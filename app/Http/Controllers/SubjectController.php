<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use Illuminate\Http\JsonResponse;

class SubjectController extends Controller
{
    public function teachers(Subject $subject): JsonResponse
    {
        $teachers = $subject->teachers()->distinct()->get([
            'teachers.id',
            'teachers.name_en',
            'teachers.name_ar',
            'teachers.email',
        ]);

        return response()->json($teachers);
    }
}

