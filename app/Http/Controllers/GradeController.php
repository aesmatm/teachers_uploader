<?php

namespace App\Http\Controllers;

use App\Models\Grade;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GradeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $teacher = $request->user();
        
        // Get only grades that the teacher has access to
        $gradeIds = DB::table('teacher_subject_grade')
            ->where('teacher_id', $teacher->id)
            ->distinct()
            ->pluck('grade_id');

        $grades = Grade::whereIn('id', $gradeIds)
            ->orderBy('name_en')
            ->get();

        return response()->json($grades);
    }

    public function subjects(Grade $grade, Request $request): JsonResponse
    {
        $teacher = $request->user();
        
        // Get only subjects for this grade that the teacher has access to
        $subjectIds = DB::table('teacher_subject_grade')
            ->where('teacher_id', $teacher->id)
            ->where('grade_id', $grade->id)
            ->distinct()
            ->pluck('subject_id');

        $subjects = Subject::whereIn('id', $subjectIds)
            ->select('id', 'code', 'name_en', 'name_ar')
            ->orderBy('name_en')
            ->get();

        return response()->json($subjects);
    }
}

