-- Update file_type enum to include 'presentation' and 'document'
-- Run this SQL directly in your MySQL database

ALTER TABLE `files` 
MODIFY COLUMN `file_type` ENUM('pdf', 'video', 'image', 'exam', 'worksheet', 'presentation', 'document') NOT NULL;


