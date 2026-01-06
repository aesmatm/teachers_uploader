<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('group_key');
            $table->string('label_en');
            $table->string('label_ar');
            $table->text('description_en')->nullable();
            $table->text('description_ar')->nullable();
            $table->tinyInteger('is_system')->default(0);
            $table->tinyInteger('is_active')->default(1);
            $table->timestamps();

            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_unicode_ci';
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('permissions');
    }
};

