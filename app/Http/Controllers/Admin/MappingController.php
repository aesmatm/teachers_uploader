<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TeacherSubjectGrade;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class MappingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = TeacherSubjectGrade::query()
            ->select('id', 'teacher_id', 'subject_id', 'grade_id', 'created_at')
            ->with([
                'teacher:id,name_en,name_ar',
                'subject:id,name_en,name_ar',
                'grade:id,name_en,name_ar'
            ])
            ->orderBy('created_at', 'desc');

        if ($request->has('teacher_id')) {
            $query->where('teacher_id', $request->teacher_id);
        }

        if ($request->has('grade_id')) {
            $query->where('grade_id', $request->grade_id);
        }

        if ($request->has('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        $page = $request->get('page');
        $perPage = $request->get('per_page');

        $adminMappingsVersionKey = 'admin_mappings_version';
        $version = (int) Cache::get($adminMappingsVersionKey, 1);
        if ($version < 1) {
            $version = 1;
            Cache::forever($adminMappingsVersionKey, $version);
        }

        if ($page !== null || $perPage !== null) {
            $perPageValue = (int) $request->get('per_page', 50);
            $perPageValue = max(1, min($perPageValue, 200));

            $cacheKey = 'admin_mappings_v' . $version . '_' . md5(json_encode($request->query()));
            $result = Cache::remember($cacheKey, 60, function () use ($query, $perPageValue) {
                return $query->paginate($perPageValue);
            });

            $data = collect($result->items())->map(function ($mapping) {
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
                'data' => $data,
                'meta' => [
                    'total' => $result->total(),
                    'current_page' => $result->currentPage(),
                    'last_page' => $result->lastPage(),
                    'per_page' => $result->perPage(),
                ],
            ]);
        }

        $cacheKey = 'admin_mappings_full_v' . $version . '_' . md5(json_encode($request->query()));
        $mappings = Cache::remember($cacheKey, 60, function () use ($query) {
            return $query->get();
        });

        return response()->json([
            'data' => $mappings->map(function ($mapping) {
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
            }),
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
        $adminMappingsVersionKey = 'admin_mappings_version';
        $currentAdminMappingsVersion = Cache::get($adminMappingsVersionKey, 1);
        Cache::forever($adminMappingsVersionKey, ((int) $currentAdminMappingsVersion) + 1);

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
        $adminMappingsVersionKey = 'admin_mappings_version';
        $currentAdminMappingsVersion = Cache::get($adminMappingsVersionKey, 1);
        Cache::forever($adminMappingsVersionKey, ((int) $currentAdminMappingsVersion) + 1);

        return response()->json([
            'message' => 'Mapping deleted successfully',
        ]);
    }
}

