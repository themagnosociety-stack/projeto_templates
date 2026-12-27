/**
 * Estrutura do banco para o produto pago: só acréscimos.
 *
 * Mesmo princípio de src/e1/estrutura.mjs: cria só o que falta e nunca apaga,
 * renomeia nem altera uma tabela ou coluna que já existe. A tabela `users`
 * já existia desde a primeira versão e é usada como está.
 *
 * Todas as tabelas novas começam com `paid_`, para ficar claro no painel do
 * banco o que é do produto pago.
 */

const TABELAS = {
  /** Uma compra por tentativa de pagamento. A liberação vem só pelo aviso do Mercado Pago, conferido. */
  paid_purchases: `
    id VARCHAR(191) NOT NULL,
    email VARCHAR(190) NOT NULL,
    first_name VARCHAR(120) NULL,
    user_id VARCHAR(191) NULL,
    lead_id VARCHAR(191) NULL,
    quiz_result_id VARCHAR(191) NULL,
    provider VARCHAR(24) NOT NULL DEFAULT 'mercadopago',
    external_reference VARCHAR(64) NOT NULL,
    preference_id VARCHAR(191) NULL,
    provider_payment_id VARCHAR(64) NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'created',
    provider_status VARCHAR(48) NULL,
    amount_cents INT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'BRL',
    paid_at DATETIME(3) NULL,
    access_until DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE INDEX paid_purchases_external_reference_key (external_reference),
    UNIQUE INDEX paid_purchases_provider_payment_id_key (provider_payment_id),
    INDEX paid_purchases_email_idx (email),
    INDEX paid_purchases_user_id_idx (user_id),
    PRIMARY KEY (id)`,

  /** T19: de qual anúncio veio cada compra (e o fbclid do quiz). Só acréscimo. */
  paid_origins: `
    id VARCHAR(191) NOT NULL,
    kind VARCHAR(16) NOT NULL,
    ref_id VARCHAR(191) NOT NULL,
    utm_source VARCHAR(120) NULL,
    utm_medium VARCHAR(120) NULL,
    utm_campaign VARCHAR(120) NULL,
    utm_content VARCHAR(120) NULL,
    utm_term VARCHAR(120) NULL,
    fbclid VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX paid_origins_ref_idx (kind, ref_id),
    INDEX paid_origins_campanha_idx (utm_campaign, utm_content),
    PRIMARY KEY (id)`,

  /** T18: dados da compra para a API de Conversões da Meta, só com o aceite dos cookies. IP e navegador saem depois do envio. */
  paid_meta: `
    purchase_id VARCHAR(191) NOT NULL,
    consent TINYINT(1) NOT NULL DEFAULT 0,
    fbp VARCHAR(120) NULL,
    fbc VARCHAR(320) NULL,
    client_ip VARCHAR(64) NULL,
    user_agent VARCHAR(400) NULL,
    sent_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (purchase_id)`,

  /** Sessão de quem entrou com e-mail e senha. Guarda só o hash do token do cookie. */
  paid_login_sessions: `
    id VARCHAR(191) NOT NULL,
    user_id VARCHAR(191) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    revoked_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    last_seen_at DATETIME(3) NULL,
    UNIQUE INDEX paid_login_sessions_token_hash_key (token_hash),
    INDEX paid_login_sessions_user_id_idx (user_id),
    PRIMARY KEY (id)`,

  /** Links de criar senha (depois da compra) e de trocar senha (esqueci). Uso único. */
  paid_password_tokens: `
    id VARCHAR(191) NOT NULL,
    user_id VARCHAR(191) NOT NULL,
    purpose VARCHAR(16) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    used_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE INDEX paid_password_tokens_token_hash_key (token_hash),
    INDEX paid_password_tokens_user_id_idx (user_id),
    PRIMARY KEY (id)`,

  /** Tentativas de entrar, para limitar quem tenta adivinhar senha. A chave é um hash (e-mail ou IP). */
  paid_login_attempts: `
    id VARCHAR(191) NOT NULL,
    key_hash VARCHAR(64) NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX paid_login_attempts_key_idx (key_hash, created_at),
    PRIMARY KEY (id)`,

  /** Cada diagnóstico feito. O Mapa entregue fica congelado no snapshot. */
  paid_diagnostics: `
    id VARCHAR(191) NOT NULL,
    user_id VARCHAR(191) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'draft',
    answers LONGTEXT NULL,
    page INT NOT NULL DEFAULT 0,
    profiles VARCHAR(16) NULL,
    content_version VARCHAR(32) NOT NULL,
    map_snapshot LONGTEXT NULL,
    completed_at DATETIME(3) NULL,
    active_plan VARCHAR(16) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX paid_diagnostics_user_id_idx (user_id),
    PRIMARY KEY (id)`,

  /** Preferências da pessoa no caderno. Hoje: como prefere ser chamada (src/pago/tratamento.mjs). */
  paid_user_settings: `
    user_id VARCHAR(191) NOT NULL,
    call_form VARCHAR(16) NULL,
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (user_id)`,

  /** Tarefas marcadas em cada plano de 30 dias. */
  paid_plan_progress: `
    id VARCHAR(191) NOT NULL,
    diagnostic_id VARCHAR(191) NOT NULL,
    opportunity_id VARCHAR(16) NOT NULL,
    done LONGTEXT NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE INDEX paid_plan_progress_key (diagnostic_id, opportunity_id),
    PRIMARY KEY (id)`,
}

async function tabelaExiste(db, tabela) {
  const linhas = await db.$queryRawUnsafe(
    'SELECT COUNT(*) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',
    tabela,
  )
  return Number(linhas[0].n) > 0
}

export async function garantirEstruturaPago(db, log = console.log) {
  const criado = []
  for (const [tabela, colunas] of Object.entries(TABELAS)) {
    if (await tabelaExiste(db, tabela)) continue
    await db.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS ${tabela} (${colunas}) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
    criado.push(tabela)
  }
  // Edições de conteúdo feitas na área administrativa (src/edicoes.mjs).
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS admin_content_edits (
      scope VARCHAR(8) NOT NULL,
      kind VARCHAR(16) NOT NULL,
      item_id VARCHAR(64) NOT NULL,
      data LONGTEXT NULL,
      deleted TINYINT(1) NOT NULL DEFAULT 0,
      updated_by VARCHAR(190) NULL,
      updated_at DATETIME(3) NOT NULL,
      PRIMARY KEY (scope, kind, item_id)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `)
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS admin_content_log (
      id VARCHAR(36) NOT NULL,
      scope VARCHAR(8) NOT NULL,
      kind VARCHAR(16) NOT NULL,
      item_id VARCHAR(64) NOT NULL,
      action VARCHAR(16) NOT NULL,
      before_json LONGTEXT NULL,
      after_json LONGTEXT NULL,
      by_email VARCHAR(190) NULL,
      created_at DATETIME(3) NOT NULL,
      INDEX admin_content_log_item_idx (scope, kind, item_id),
      PRIMARY KEY (id)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `)

  if (criado.length) log(`estrutura do produto pago acrescentada: ${criado.join(', ')}.`)
  return criado
}
