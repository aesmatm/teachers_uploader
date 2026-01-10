<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Make classroom_id nullable in viewer_tokens to allow tokens without classroom binding
     */
    public function up(): void
    {
        Schema::table('viewer_tokens', function (Blueprint $table) {
            // MySQL allows foreign keys on nullable columns; simply modify to NULL
        });

        DB::statement('ALTER TABLE viewer_tokens MODIFY classroom_id BIGINT UNSIGNED NULL');
    }

    /**
     * Revert classroom_id to NOT NULL
     */
    public function down(): void
    {
        Schema::table('viewer_tokens', function (Blueprint $table) {
            // Revert to NOT NULL if needed
        });

        DB::statement('ALTER TABLE viewer_tokens MODIFY classroom_id BIGINT UNSIGNED NOT NULL');
    }
};

