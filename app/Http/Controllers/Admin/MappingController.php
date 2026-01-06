<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TeacherSubjectGrade;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class MappingController extends Controller
{
    public function index(): JsonResponse
    {
        // Use select to limit loaded columns and eager load with specific columns
        $mappings = TeacherSubjectGrade::select('id', 'teacher_id', 'subject_id', 'grade_id', 'created_at')
            ->with([
                'teacher:id,name_en,name_ar',
                'subject:id,name_en,name_ar',
                'grade:id,name_en,name_ar'
            ])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($mapping) {
                return [
                    'id' => $mapping->id,
                    'teacher' => $mapping->teacher ? [
                        'id' => $mapping->teacher->id,
                        'name_en' => $mapping->teacher->name_en,
                        'name_ar' => $mapping->teacher->name_ar,
                    ] : null,
                    'subject' => $mapping->subject ? [
                        'id' => $mapping->subject->id,
                        'name_en' => $mapping->subject->name_en,
                        'name_ar' => $mapping->subject->name_ar,
                    ] : null,
                    'grade' => $mapping->grade ? [
                        'id' => $mapping->grade->id,
                        'name_en' => $mapping->grade->name_en,
                        'name_ar' => $mapping->grade->name_ar,
                    ] : null,
                    'created_at' => $mapping->created_at,
                ];
            });

        return response()->json([
            'data' => $mappings,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'teacher_id' => 'required|exists:teachers,id',
            'grade_id' => 'required|exists:grades,id',
            'subject_id' => 'required|exists:subjects,id',
        ]);

        // Check if mapping already exists
        $existing = TeacherSubjectGrade::where('teacher_id', $validated['teacher_id'])
            ->where('grade_id', $validated['grade_id'])
            ->where('subject_id', $validated['subject_id'])
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'This mapping already exists',
            ], 422);
        }

        $mapping = TeacherSubjectGrade::create($validated);

        // Clear cache when mappings change
        Cache::forget('lookup_teachers');

        $mapping->load(['teacher:id,name_en,name_ar', 'subject:id,name_en,name_ar', 'grade:id,name_en,name_ar']);

        return response()->json([
            'message' => 'Mapping created successfully',
            'data' => [
                'id' => $mapping->id,
                'teacher' => [
                    'id' => $mapping->teacher->id,
                    'name_en' => $mapping->teacher->name_en,
                    'name_ar' => $mapping->teacher->name_ar,
                ],
                'subject' => [
                    'id' => $mapping->subject->id,
                    'name_en' => $mapping->subject->name_en,
                    'name_ar' => $mapping->subject->name_ar,
                ],
                'grade' => [
                    'id' => $mapping->grade->id,
                    'name_en' => $mapping->grade->name_en,
                    'name_ar' => $mapping->grade->name_ar,
                ],
                'created_at' => $mapping->created_at,
            ],
        ], 201);
    }

    public function destroy($mapping): JsonResponse
    {
        $mapping = TeacherSubjectGrade::findOrFail($mapping);
        $mapping->delete();

        // Clear cache when mappings change
        Cache::forget('lookup_teachers');

        return response()->json([
            'message' => 'Mapping deleted successfully',
        ]);
    }
}

