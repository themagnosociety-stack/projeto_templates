-- CreateTable
CREATE TABLE `profiles` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(3) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `identity_phrase` TEXT NOT NULL,
    `short_definition` TEXT NOT NULL,
    `full_definition` TEXT NOT NULL,
    `central_mechanism` TEXT NOT NULL,
    `typical_question` TEXT NOT NULL,
    `attention_points` JSON NOT NULL,
    `natural_movements` JSON NOT NULL,
    `value_generation` TEXT NOT NULL,
    `success_criterion` TEXT NOT NULL,
    `characteristics` JSON NOT NULL,
    `functional_expression` TEXT NOT NULL,
    `pressure_expression` TEXT NOT NULL,
    `typical_excess` TEXT NOT NULL,
    `possible_blockers` JSON NOT NULL,
    `not_meaning` TEXT NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `content_version` VARCHAR(32) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `profiles_code_key`(`code`),
    INDEX `profiles_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_questions` (
    `id` VARCHAR(191) NOT NULL,
    `question_id` VARCHAR(8) NOT NULL,
    `quiz_version` VARCHAR(32) NOT NULL,
    `position` INTEGER NOT NULL,
    `question_text` TEXT NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `quiz_questions_quiz_version_position_idx`(`quiz_version`, `position`),
    UNIQUE INDEX `quiz_questions_question_id_quiz_version_key`(`question_id`, `quiz_version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_options` (
    `id` VARCHAR(191) NOT NULL,
    `option_id` VARCHAR(12) NOT NULL,
    `quiz_version` VARCHAR(32) NOT NULL,
    `question_ref_id` VARCHAR(191) NOT NULL,
    `option_key` VARCHAR(1) NOT NULL,
    `option_text` TEXT NOT NULL,
    `position` INTEGER NOT NULL,
    `profile_code` VARCHAR(3) NOT NULL,
    `evidence_tag` VARCHAR(32) NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `quiz_options_question_ref_id_idx`(`question_ref_id`),
    INDEX `quiz_options_quiz_version_idx`(`quiz_version`),
    UNIQUE INDEX `quiz_options_option_id_quiz_version_key`(`option_id`, `quiz_version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `profile_pairs` (
    `id` VARCHAR(191) NOT NULL,
    `pair_id` VARCHAR(16) NOT NULL,
    `profile_a` VARCHAR(3) NOT NULL,
    `profile_b` VARCHAR(3) NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `meaning` TEXT NOT NULL,
    `interaction` TEXT NOT NULL,
    `value_points` JSON NOT NULL,
    `natural_tension` TEXT NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `profile_pairs_pair_id_key`(`pair_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `directional_interpretations` (
    `id` VARCHAR(191) NOT NULL,
    `combination_id` VARCHAR(8) NOT NULL,
    `pair_id` VARCHAR(16) NOT NULL,
    `dominant_profile` VARCHAR(3) NOT NULL,
    `secondary_profile` VARCHAR(3) NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `directional_summary` TEXT NOT NULL,
    `secondary_modifier` TEXT NOT NULL,
    `characteristics` JSON NOT NULL,
    `directional_tension` TEXT NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `directional_interpretations_combination_id_key`(`combination_id`),
    INDEX `directional_interpretations_pair_id_idx`(`pair_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `profile_skills` (
    `id` VARCHAR(191) NOT NULL,
    `skill_id` VARCHAR(48) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` TEXT NOT NULL,
    `primary_profile` VARCHAR(3) NOT NULL,
    `evidence_tags` JSON NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `profile_skills_skill_id_key`(`skill_id`),
    INDEX `profile_skills_primary_profile_idx`(`primary_profile`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `combined_skills` (
    `id` VARCHAR(191) NOT NULL,
    `combined_skill_id` VARCHAR(48) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` TEXT NOT NULL,
    `pair_id` VARCHAR(16) NOT NULL,
    `profiles` JSON NOT NULL,
    `evidence_tags` JSON NOT NULL,
    `display_order` INTEGER NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `combined_skills_combined_skill_id_key`(`combined_skill_id`),
    INDEX `combined_skills_pair_id_display_order_idx`(`pair_id`, `display_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `directional_strengths` (
    `id` VARCHAR(191) NOT NULL,
    `strength_id` VARCHAR(48) NOT NULL,
    `combination_id` VARCHAR(8) NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `description` TEXT NOT NULL,
    `blocker` TEXT NOT NULL,
    `display_order` INTEGER NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `directional_strengths_strength_id_key`(`strength_id`),
    INDEX `directional_strengths_combination_id_display_order_idx`(`combination_id`, `display_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `applications` (
    `id` VARCHAR(191) NOT NULL,
    `application_id` VARCHAR(16) NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `description` TEXT NOT NULL,
    `type` VARCHAR(24) NOT NULL,
    `context` VARCHAR(64) NOT NULL,
    `primary_profiles` JSON NOT NULL,
    `compatible_pairs` JSON NOT NULL,
    `evidence_tags` JSON NOT NULL,
    `entry_level` VARCHAR(16) NOT NULL,
    `formalization_level` VARCHAR(16) NOT NULL,
    `requires_specific_training` BOOLEAN NOT NULL,
    `regulated_activity` BOOLEAN NOT NULL,
    `base_priority` INTEGER NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `applications_application_id_key`(`application_id`),
    INDEX `applications_status_base_priority_idx`(`status`, `base_priority`),
    INDEX `applications_context_idx`(`context`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_sessions` (
    `id` VARCHAR(191) NOT NULL,
    `session_id` VARCHAR(64) NOT NULL,
    `quiz_version` VARCHAR(32) NOT NULL,
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completed_at` DATETIME(3) NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'started',
    `answer_count` INTEGER NOT NULL DEFAULT 0,
    `session_token_hash` VARCHAR(64) NULL,
    `session_token_expires_at` DATETIME(3) NULL,
    `lead_id` VARCHAR(191) NULL,
    `utm_source` VARCHAR(120) NULL,
    `utm_medium` VARCHAR(120) NULL,
    `utm_campaign` VARCHAR(120) NULL,
    `utm_content` VARCHAR(120) NULL,
    `utm_term` VARCHAR(120) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `quiz_sessions_session_id_key`(`session_id`),
    UNIQUE INDEX `quiz_sessions_session_token_hash_key`(`session_token_hash`),
    INDEX `quiz_sessions_quiz_version_status_idx`(`quiz_version`, `status`),
    INDEX `quiz_sessions_lead_id_idx`(`lead_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_answers` (
    `id` VARCHAR(191) NOT NULL,
    `session_id` VARCHAR(191) NOT NULL,
    `quiz_version` VARCHAR(32) NOT NULL,
    `question_id` VARCHAR(8) NOT NULL,
    `selected_option_id` VARCHAR(12) NOT NULL,
    `selected_option_key` VARCHAR(1) NOT NULL,
    `profile_code` VARCHAR(3) NOT NULL,
    `evidence_tag` VARCHAR(32) NOT NULL,
    `answered_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `quiz_answers_session_id_idx`(`session_id`),
    UNIQUE INDEX `quiz_answers_session_id_question_id_key`(`session_id`, `question_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_results` (
    `id` VARCHAR(191) NOT NULL,
    `session_id` VARCHAR(191) NOT NULL,
    `quiz_version` VARCHAR(32) NOT NULL,
    `profile_scores` JSON NOT NULL,
    `evidence_counts` JSON NOT NULL,
    `dominant_profile` VARCHAR(3) NULL,
    `secondary_profile` VARCHAR(3) NULL,
    `pair_id` VARCHAR(16) NULL,
    `combination_id` VARCHAR(8) NULL,
    `technical_tie` BOOLEAN NOT NULL DEFAULT false,
    `selected_skill_ids` JSON NULL,
    `selected_strength_ids` JSON NULL,
    `selected_application_ids` JSON NULL,
    `calculated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `quiz_results_session_id_key`(`session_id`),
    INDEX `quiz_results_combination_id_idx`(`combination_id`),
    INDEX `quiz_results_quiz_version_idx`(`quiz_version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `leads` (
    `id` VARCHAR(191) NOT NULL,
    `first_name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(190) NOT NULL,
    `marketing_opt_in` BOOLEAN NOT NULL DEFAULT false,
    `marketing_opt_in_at` DATETIME(3) NULL,
    `email_verified_at` DATETIME(3) NULL,
    `last_access_link_requested_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `leads_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `access_tokens` (
    `id` VARCHAR(191) NOT NULL,
    `lead_id` VARCHAR(191) NOT NULL,
    `purpose` VARCHAR(24) NOT NULL,
    `token_hash` VARCHAR(64) NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'active',
    `expires_at` DATETIME(3) NOT NULL,
    `used_at` DATETIME(3) NULL,
    `quiz_session_id` VARCHAR(191) NULL,
    `quiz_result_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `access_tokens_token_hash_key`(`token_hash`),
    INDEX `access_tokens_lead_id_idx`(`lead_id`),
    INDEX `access_tokens_status_expires_at_idx`(`status`, `expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `communication_logs` (
    `id` VARCHAR(191) NOT NULL,
    `lead_id` VARCHAR(191) NOT NULL,
    `quiz_session_id` VARCHAR(191) NULL,
    `communication_type` VARCHAR(24) NOT NULL,
    `provider` VARCHAR(32) NOT NULL,
    `recipient` VARCHAR(190) NOT NULL,
    `status` VARCHAR(16) NOT NULL DEFAULT 'pending',
    `external_message_id` VARCHAR(190) NULL,
    `error_code` VARCHAR(64) NULL,
    `error_message` TEXT NULL,
    `idempotency_key` VARCHAR(190) NOT NULL,
    `sent_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `communication_logs_idempotency_key_key`(`idempotency_key`),
    INDEX `communication_logs_lead_id_idx`(`lead_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rate_limits` (
    `id` VARCHAR(191) NOT NULL,
    `hash_key` VARCHAR(190) NOT NULL,
    `window_start` DATETIME(3) NOT NULL,
    `count` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rate_limits_hash_key_key`(`hash_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(190) NOT NULL,
    `password_hash` VARCHAR(255) NULL,
    `name` VARCHAR(120) NULL,
    `email_verified_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `quiz_options` ADD CONSTRAINT `quiz_options_question_ref_id_fkey` FOREIGN KEY (`question_ref_id`) REFERENCES `quiz_questions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `directional_interpretations` ADD CONSTRAINT `directional_interpretations_pair_id_fkey` FOREIGN KEY (`pair_id`) REFERENCES `profile_pairs`(`pair_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `combined_skills` ADD CONSTRAINT `combined_skills_pair_id_fkey` FOREIGN KEY (`pair_id`) REFERENCES `profile_pairs`(`pair_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `directional_strengths` ADD CONSTRAINT `directional_strengths_combination_id_fkey` FOREIGN KEY (`combination_id`) REFERENCES `directional_interpretations`(`combination_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_sessions` ADD CONSTRAINT `quiz_sessions_lead_id_fkey` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_answers` ADD CONSTRAINT `quiz_answers_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `quiz_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_results` ADD CONSTRAINT `quiz_results_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `quiz_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `access_tokens` ADD CONSTRAINT `access_tokens_lead_id_fkey` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `communication_logs` ADD CONSTRAINT `communication_logs_lead_id_fkey` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


-- CreateTable
CREATE TABLE `content_state` (
    `id` VARCHAR(191) NOT NULL,
    `fingerprint` VARCHAR(64) NOT NULL,
    `records` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
