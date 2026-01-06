-- Phase 7: Add Teaching Mode Support
-- Add teaching_mode_enabled column to classrooms table
ALTER TABLE `classrooms`
ADD COLUMN IF NOT EXISTS `teaching_mode_enabled` tinyint(1) NOT NULL DEFAULT 1
AFTER `is_active`;
-- Note: If your MySQL version doesn't support IF NOT EXISTS, use:
-- ALTER TABLE `classrooms` 
-- ADD COLUMN `teaching_mode_enabled` tinyint(1) NOT NULL DEFAULT 1 AFTER `is_active`;