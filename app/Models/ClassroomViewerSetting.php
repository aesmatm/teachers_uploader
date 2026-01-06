<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassroomViewerSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'classroom_id',
        'allow_subject_id',
        'allow_teacher_id',
        'allow_file_type',
        'is_enabled',
    ];

    protected $casts = [
        'is_enabled' => 'boolean',
    ];

    /**
     * Get the classroom this setting belongs to
     */
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    /**
     * Get the allowed subject (if restricted)
     */
    public function allowedSubject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'allow_subject_id');
    }

    /**
     * Get the allowed teacher (if restricted)
     */
    public function allowedTeacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'allow_teacher_id');
    }
}

