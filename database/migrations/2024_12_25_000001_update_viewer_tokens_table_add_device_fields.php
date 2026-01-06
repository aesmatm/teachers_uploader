<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('viewer_tokens', function (Blueprint $table) {
            // Add new fields
            $table->string('classroom_code', 50)->nullable()->after('classroom_id');
            $table->string('device_id', 100)->nullable()->after('classroom_code');
            $table->timestamp('last_used_at')->nullable()->after('expires_at');
            
            // Update token column to support longer hashed tokens (bcrypt hash is 60 chars)
            $table->string('token', 255)->change();
            
            // Add indexes
            $table->index(['device_id', 'is_active']);
            $table->index(['classroom_code', 'is_active']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('viewer_tokens', function (Blueprint $table) {
            $table->dropIndex(['device_id', 'is_active']);
            $table->dropIndex(['classroom_code', 'is_active']);
            $table->dropColumn(['classroom_code', 'device_id', 'last_used_at']);
            $table->string('token', 64)->change();
        });
    }
};

