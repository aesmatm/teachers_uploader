<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Modify the enum column to include 'presentation' and 'document'
        DB::statement("ALTER TABLE `files` MODIFY COLUMN `file_type` ENUM('pdf', 'video', 'image', 'exam', 'worksheet', 'presentation', 'document') NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert to original enum values
        DB::statement("ALTER TABLE `files` MODIFY COLUMN `file_type` ENUM('pdf', 'video', 'image', 'exam', 'worksheet') NOT NULL");
    }
};


