<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\Grade;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class LookupController extends Controller
{
    public function teachers(): JsonResponse
    {
        // Cache teachers lookup for 5 minutes to improve performance
        $teachers = Cache::remember('lookup_teachers', 300, function () {
            // Use subqueries to avoid N+1 queries
            return Teacher::select('teachers.*')
                ->withCount('files')
                ->selectRaw('(
                    SELECT COUNT(DISTINCT subject_id) 
                    FROM teacher_subject_grade 
                    WHERE teacher_id = teachers.id
                ) as subjects_count')
                ->selectRaw('(
                    SELECT COUNT(DISTINCT grade_id) 
                    FROM teacher_subject_grade 
                    WHERE teacher_id = teachers.id
                ) as grades_count')
                ->orderBy('name_en')
                ->get()
                ->map(function ($teacher) {
                    return [
                        'id' => $teacher->id,
                        'name_en' => $teacher->name_en,
                        'name_ar' => $teacher->name_ar,
                        'email' => $teacher->email,
                        'subjects_count' => (int) $teacher->subjects_count,
                        'grades_count' => (int) $teacher->grades_count,
                        'files_count' => $teacher->files_count,
                    ];
                });
        });

        return response()->json([
            'data' => $teachers,
        ]);
    }

    public function grades(): JsonResponse
    {
        // Cache grades lookup for 10 minutes (rarely changes)
        $grades = Cache::remember('lookup_grades', 600, function () {
            return Grade::orderBy('name_en')->get();
        });

        return response()->json([
            'data' => $grades,
        ]);
    }

    public function subjects(): JsonResponse
    {
        // Cache subjects lookup for 10 minutes (rarely changes)
        $subjects = Cache::remember('lookup_subjects', 600, function () {
            return Subject::orderBy('name_en')->get();
        });

        return response()->json([
            'data' => $subjects,
        ]);
    }
}

