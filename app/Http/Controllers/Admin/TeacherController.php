<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class TeacherController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Teacher::query()
            ->select('teachers.id', 'teachers.name_en', 'teachers.name_ar', 'teachers.username', 'teachers.email')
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
            ->orderBy('name_en');

        $page = $request->get('page');
        $perPage = $request->get('per_page');

        if ($page !== null || $perPage !== null) {
            $perPageValue = (int) $request->get('per_page', 50);
            $perPageValue = max(1, min($perPageValue, 200));

            $adminTeachersVersionKey = 'admin_teachers_version';
            $version = (int) Cache::get($adminTeachersVersionKey, 1);
            if ($version < 1) {
                $version = 1;
                Cache::forever($adminTeachersVersionKey, $version);
            }

            $cacheKey = 'admin_teachers_v' . $version . '_' . md5(json_encode($request->query()));
            $result = Cache::remember($cacheKey, 60, function () use ($query, $perPageValue) {
                return $query->paginate($perPageValue);
            });

            $data = collect($result->items())->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name_en' => $teacher->name_en,
                    'name_ar' => $teacher->name_ar,
                    'username' => $teacher->username,
                    'email' => $teacher->email,
                    'subjects_count' => (int) $teacher->subjects_count,
                    'grades_count' => (int) $teacher->grades_count,
                    'files_count' => $teacher->files_count,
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

        $teachers = Cache::remember('admin_teachers_list', 60, function () use ($query) {
            return $query->get();
        });

        return response()->json([
            'data' => $teachers->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name_en' => $teacher->name_en,
                    'name_ar' => $teacher->name_ar,
                    'username' => $teacher->username,
                    'email' => $teacher->email,
                    'subjects_count' => (int) $teacher->subjects_count,
                    'grades_count' => (int) $teacher->grades_count,
                    'files_count' => $teacher->files_count,
                ];
            }),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name_en' => 'required|string|max:255',
            'name_ar' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:teachers,username',
            'email' => 'required|email|unique:teachers,email',
            'password' => 'required|string|min:6',
        ]);

        $teacher = Teacher::create([
            'name_en' => $validated['name_en'],
            'name_ar' => $validated['name_ar'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        // Clear cache when teachers change
        Cache::forget('lookup_teachers');
        Cache::forget('admin_stats');
        Cache::forget('admin_teachers_list');
        $adminTeachersVersionKey = 'admin_teachers_version';
        $currentAdminTeachersVersion = Cache::get($adminTeachersVersionKey, 1);
        Cache::forever($adminTeachersVersionKey, ((int) $currentAdminTeachersVersion) + 1);

        return response()->json([
            'message' => 'Teacher created successfully',
            'data' => [
                'id' => $teacher->id,
                'name_en' => $teacher->name_en,
                'name_ar' => $teacher->name_ar,
                'username' => $teacher->username,
                'email' => $teacher->email,
                'subjects_count' => 0,
                'grades_count' => 0,
                'files_count' => 0,
            ],
        ], 201);
    }

    public function show(Teacher $teacher): JsonResponse
    {
        // Use single query with subqueries to avoid multiple queries
        $teacher->loadCount('files');
        
        $subjectsCount = DB::table('teacher_subject_grade')
            ->where('teacher_id', $teacher->id)
            ->distinct('subject_id')
            ->count('subject_id');
        
        $gradesCount = DB::table('teacher_subject_grade')
            ->where('teacher_id', $teacher->id)
            ->distinct('grade_id')
            ->count('grade_id');

        return response()->json([
            'data' => [
                'id' => $teacher->id,
                'name_en' => $teacher->name_en,
                'name_ar' => $teacher->name_ar,
                'username' => $teacher->username,
                'email' => $teacher->email,
                'subjects_count' => $subjectsCount,
                'grades_count' => $gradesCount,
                'files_count' => $teacher->files_count,
            ],
        ]);
    }

    public function update(Request $request, Teacher $teacher): JsonResponse
    {
        $validated = $request->validate([
            'name_en' => 'sometimes|string|max:255',
            'name_ar' => 'sometimes|string|max:255',
            'username' => ['sometimes', 'string', 'max:255', Rule::unique('teachers')->ignore($teacher->id)],
            'email' => ['sometimes', 'email', Rule::unique('teachers')->ignore($teacher->id)],
            'password' => 'sometimes|string|min:6',
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }

        $teacher->update($validated);
        Cache::forget('lookup_teachers');
        Cache::forget('admin_teachers_list');
        $adminTeachersVersionKey = 'admin_teachers_version';
        $currentAdminTeachersVersion = Cache::get($adminTeachersVersionKey, 1);
        Cache::forever($adminTeachersVersionKey, ((int) $currentAdminTeachersVersion) + 1);

        return response()->json([
            'message' => 'Teacher updated successfully',
            'data' => $teacher,
        ]);
    }

    public function destroy(Teacher $teacher): JsonResponse
    {
        $teacher->delete();

        // Clear cache when teachers change
        Cache::forget('lookup_teachers');
        Cache::forget('admin_stats');
        Cache::forget('admin_teachers_list');
        $adminTeachersVersionKey = 'admin_teachers_version';
        $currentAdminTeachersVersion = Cache::get($adminTeachersVersionKey, 1);
        Cache::forever($adminTeachersVersionKey, ((int) $currentAdminTeachersVersion) + 1);

        return response()->json([
            'message' => 'Teacher deleted successfully',
        ]);
    }
}

