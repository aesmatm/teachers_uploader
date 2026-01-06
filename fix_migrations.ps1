# Fix migrations - Mark existing migrations as run
# Since tables were created via SQL directly (phase6_tables.sql)

Write-Host "Marking migrations as run..." -ForegroundColor Yellow

$sql = @"
INSERT IGNORE INTO migrations (migration, batch) VALUES
('2024_12_22_000001_add_indexes_to_files_table_for_viewer', 1),
('2024_12_23_000001_add_presentation_and_document_to_files_table_file_type_enum', 1),
('2024_12_24_000001_create_classrooms_table', 1),
('2024_12_24_000002_create_classroom_viewer_settings_table', 1),
('2024_12_24_000003_create_viewer_audit_logs_table', 1),
('2024_12_24_000004_create_viewer_tokens_table', 1),
('2024_12_24_000005_add_teaching_mode_to_classrooms_table', 1);
"@

docker-compose exec db mysql -u root -proot teachers_uploader -e $sql

Write-Host "Running remaining migrations..." -ForegroundColor Yellow
docker-compose exec app php artisan migrate --force

Write-Host "`nDone! Check status:" -ForegroundColor Green
docker-compose exec app php artisan migrate:status

