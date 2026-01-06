<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Teacher extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name_en',
        'name_ar',
        'username',
        'email',
        'password',
        'avatar',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'teacher_subject_grade')
            ->withPivot('grade_id')
            ->withTimestamps();
    }

    public function grades(): BelongsToMany
    {
        return $this->belongsToMany(Grade::class, 'teacher_subject_grade')
            ->withPivot('subject_id')
            ->withTimestamps();
    }

    public function files(): HasMany
    {
        return $this->hasMany(File::class);
    }

    public function hasAccessToGradeAndSubject(int $gradeId, int $subjectId): bool
    {
        return TeacherSubjectGrade::where('teacher_id', $this->id)
            ->where('grade_id', $gradeId)
            ->where('subject_id', $subjectId)
            ->exists();
    }

    public function teacherSubjectGrade()
    {
        return $this->hasMany(TeacherSubjectGrade::class);
    }
}
