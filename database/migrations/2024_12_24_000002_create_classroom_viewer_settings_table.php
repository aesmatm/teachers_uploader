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
        Schema::create('classroom_viewer_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('classroom_id')->constrained('classrooms')->onDelete('cascade');
            $table->foreignId('allow_subject_id')->nullable()->constrained('subjects')->onDelete('cascade');
            $table->foreignId('allow_teacher_id')->nullable()->constrained('teachers')->onDelete('cascade');
            $table->enum('allow_file_type', ['pdf', 'video', 'image', 'exam', 'worksheet', 'presentation', 'document'])->nullable();
            $table->boolean('is_enabled')->default(true);
            $table->timestamps();

            // Index for faster lookups
            $table->index(['classroom_id', 'is_enabled']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classroom_viewer_settings');
    }
};
