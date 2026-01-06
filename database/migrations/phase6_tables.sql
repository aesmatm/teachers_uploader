-- Phase 6: Classroom Governance Tables
-- Run this SQL directly in phpMyAdmin or MySQL
-- 1. Create classrooms table
CREATE TABLE IF NOT EXISTS `classrooms` (
    `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    `code` varchar(255) NOT NULL,
    `name_en` varchar(255) NOT NULL,
    `name_ar` varchar(255) NOT NULL,
    `grade_id` bigint(20) UNSIGNED DEFAULT NULL,
    `is_active` tinyint(1) NOT NULL DEFAULT 1,
    `created_at` timestamp NULL DEFAULT NULL,
    `updated_at` timestamp NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `classrooms_code_unique` (`code`),
    KEY `classrooms_grade_id_foreign` (`grade_id`),
    CONSTRAINT `classrooms_grade_id_foreign` FOREIGN KEY (`grade_id`) REFERENCES `grades` (`id`) ON DELETE
    SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
-- 2. Create classroom_viewer_settings table
CREATE TABLE IF NOT EXISTS `classroom_viewer_settings` (
    `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    `classroom_id` bigint(20) UNSIGNED NOT NULL,
    `allow_subject_id` bigint(20) UNSIGNED DEFAULT NULL,
    `allow_teacher_id` bigint(20) UNSIGNED DEFAULT NULL,
    `allow_file_type` enum(
        'pdf',
        'video',
        'image',
        'exam',
        'worksheet',
        'presentation',
        'document'
    ) DEFAULT NULL,
    `is_enabled` tinyint(1) NOT NULL DEFAULT 1,
    `created_at` timestamp NULL DEFAULT NULL,
    `updated_at` timestamp NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `classroom_viewer_settings_classroom_id_foreign` (`classroom_id`),
    KEY `classroom_viewer_settings_allow_subject_id_foreign` (`allow_subject_id`),
    KEY `classroom_viewer_settings_allow_teacher_id_foreign` (`allow_teacher_id`),
    KEY `classroom_viewer_settings_classroom_id_is_enabled_index` (`classroom_id`, `is_enabled`),
    CONSTRAINT `classroom_viewer_settings_allow_subject_id_foreign` FOREIGN KEY (`allow_subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE,
    CONSTRAINT `classroom_viewer_settings_allow_teacher_id_foreign` FOREIGN KEY (`allow_teacher_id`) REFERENCES `teachers` (`id`) ON DELETE CASCADE,
    CONSTRAINT `classroom_viewer_settings_classroom_id_foreign` FOREIGN KEY (`classroom_id`) REFERENCES `classrooms` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
-- 3. Create viewer_audit_logs table
CREATE TABLE IF NOT EXISTS `viewer_audit_logs` (
    `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    `classroom_id` bigint(20) UNSIGNED NOT NULL,
    `subject_id` bigint(20) UNSIGNED DEFAULT NULL,
    `teacher_id` bigint(20) UNSIGNED DEFAULT NULL,
    `grade_id` bigint(20) UNSIGNED DEFAULT NULL,
    `file_id` bigint(20) UNSIGNED DEFAULT NULL,
    `action` enum('viewed', 'streamed', 'downloaded') NOT NULL DEFAULT 'viewed',
    `viewer_ip` varchar(45) NOT NULL,
    `created_at` timestamp NULL DEFAULT NULL,
    `updated_at` timestamp NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    KEY `viewer_audit_logs_classroom_id_foreign` (`classroom_id`),
    KEY `viewer_audit_logs_subject_id_foreign` (`subject_id`),
    KEY `viewer_audit_logs_teacher_id_foreign` (`teacher_id`),
    KEY `viewer_audit_logs_grade_id_foreign` (`grade_id`),
    KEY `viewer_audit_logs_file_id_foreign` (`file_id`),
    KEY `viewer_audit_logs_classroom_id_created_at_index` (`classroom_id`, `created_at`),
    KEY `viewer_audit_logs_file_id_created_at_index` (`file_id`, `created_at`),
    KEY `viewer_audit_logs_created_at_index` (`created_at`),
    CONSTRAINT `viewer_audit_logs_classroom_id_foreign` FOREIGN KEY (`classroom_id`) REFERENCES `classrooms` (`id`) ON DELETE CASCADE,
    CONSTRAINT `viewer_audit_logs_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `files` (`id`) ON DELETE
    SET NULL,
        CONSTRAINT `viewer_audit_logs_grade_id_foreign` FOREIGN KEY (`grade_id`) REFERENCES `grades` (`id`) ON DELETE
    SET NULL,
        CONSTRAINT `viewer_audit_logs_subject_id_foreign` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE
    SET NULL,
        CONSTRAINT `viewer_audit_logs_teacher_id_foreign` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`) ON DELETE
    SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
-- 4. Add teaching_mode_enabled to classrooms (if not exists)
ALTER TABLE `classrooms`
ADD COLUMN IF NOT EXISTS `teaching_mode_enabled` tinyint(1) NOT NULL DEFAULT 1
AFTER `is_active`;
-- 5. Create viewer_tokens table
CREATE TABLE IF NOT EXISTS `viewer_tokens` (
    `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    `token` varchar(64) NOT NULL,
    `classroom_id` bigint(20) UNSIGNED NOT NULL,
    `is_active` tinyint(1) NOT NULL DEFAULT 1,
    `expires_at` timestamp NULL DEFAULT NULL,
    `created_at` timestamp NULL DEFAULT NULL,
    `updated_at` timestamp NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `viewer_tokens_token_unique` (`token`),
    KEY `viewer_tokens_token_is_active_index` (`token`, `is_active`),
    KEY `viewer_tokens_classroom_id_is_active_index` (`classroom_id`, `is_active`),
    CONSTRAINT `viewer_tokens_classroom_id_foreign` FOREIGN KEY (`classroom_id`) REFERENCES `classrooms` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;