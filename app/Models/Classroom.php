<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Classroom extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name_en',
        'name_ar',
        'grade_id',
        'is_active',
        'teaching_mode_enabled',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'teaching_mode_enabled' => 'boolean',
    ];

    /**
     * Get the grade assigned to this classroom
     */
    public function grade(): BelongsTo
    {
        return $this->belongsTo(Grade::class);
    }

    /**
     * Get viewer settings for this classroom
     */
    public function viewerSettings(): HasMany
    {
        return $this->hasMany(ClassroomViewerSetting::class);
    }

    /**
     * Get active viewer tokens for this classroom
     */
    public function viewerTokens(): HasMany
    {
        return $this->hasMany(ViewerToken::class);
    }

    /**
     * Get audit logs for this classroom
     */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(ViewerAuditLog::class);
    }
}

