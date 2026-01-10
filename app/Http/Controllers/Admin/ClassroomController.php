<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\ClassroomViewerSetting;
use App\Models\ViewerToken;
use App\Models\ViewerAuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;

class ClassroomController extends Controller
{
    /**
     * Get all classrooms
     */
    public function index(Request $request): JsonResponse
    {
        $query = Classroom::query()
            ->select('id', 'code', 'name_en', 'name_ar', 'grade_id', 'is_active', 'teaching_mode_enabled', 'created_at', 'updated_at')
            ->with(['grade:id,code,name_en,name_ar'])
            ->withCount([
                'viewerTokens as active_tokens_count' => function ($q) {
                    $q->where('is_active', true);
                },
                'viewerSettings as settings_count' => function ($q) {
                    $q->where('is_enabled', true);
                },
            ]);

        // Apply filters
        if ($request->has('grade_id')) {
            $query->where('grade_id', $request->grade_id);
        }

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $page = $request->get('page');
        $perPage = $request->get('per_page');

        $adminClassroomsVersionKey = 'admin_classrooms_version';
        $version = (int) Cache::get($adminClassroomsVersionKey, 1);
        if ($version < 1) {
            $version = 1;
            Cache::forever($adminClassroomsVersionKey, $version);
        }

        if ($page !== null || $perPage !== null) {
            $perPageValue = (int) $request->get('per_page', 50);
            $perPageValue = max(1, min($perPageValue, 200));

            $cacheKey = 'admin_classrooms_v' . $version . '_' . md5(json_encode($request->query()));
            $result = Cache::remember($cacheKey, 60, function () use ($query, $perPageValue) {
                return $query->orderBy('code')->paginate($perPageValue);
            });

            $data = collect($result->items())->map(function ($classroom) {
                return [
                    'id' => $classroom->id,
                    'code' => $classroom->code,
                    'name_en' => $classroom->name_en,
                    'name_ar' => $classroom->name_ar,
                    'grade_id' => $classroom->grade_id,
                    'grade' => $classroom->grade ? [
                        'id' => $classroom->grade->id,
                        'code' => $classroom->grade->code,
                        'name_en' => $classroom->grade->name_en,
                        'name_ar' => $classroom->grade->name_ar,
                    ] : null,
                    'is_active' => $classroom->is_active,
                    'teaching_mode_enabled' => $classroom->teaching_mode_enabled ?? true,
                    'active_tokens_count' => (int) ($classroom->active_tokens_count ?? 0),
                    'settings_count' => (int) ($classroom->settings_count ?? 0),
                    'created_at' => $classroom->created_at ? $classroom->created_at->toISOString() : null,
                    'updated_at' => $classroom->updated_at ? $classroom->updated_at->toISOString() : null,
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

        $cacheKey = 'admin_classrooms_full_v' . $version . '_' . md5(json_encode($request->query()));
        $classrooms = Cache::remember($cacheKey, 60, function () use ($query) {
            return $query->orderBy('code')->get();
        })->map(function ($classroom) {
            return [
                'id' => $classroom->id,
                'code' => $classroom->code,
                'name_en' => $classroom->name_en,
                'name_ar' => $classroom->name_ar,
                'grade_id' => $classroom->grade_id,
                'grade' => $classroom->grade ? [
                    'id' => $classroom->grade->id,
                    'code' => $classroom->grade->code,
                    'name_en' => $classroom->grade->name_en,
                    'name_ar' => $classroom->grade->name_ar,
                ] : null,
                'is_active' => $classroom->is_active,
                'teaching_mode_enabled' => $classroom->teaching_mode_enabled ?? true,
                'active_tokens_count' => (int) ($classroom->active_tokens_count ?? 0),
                'settings_count' => (int) ($classroom->settings_count ?? 0),
                'created_at' => $classroom->created_at ? $classroom->created_at->toISOString() : null,
                'updated_at' => $classroom->updated_at ? $classroom->updated_at->toISOString() : null,
            ];
        });

        return response()->json([
            'data' => $classrooms,
            'meta' => [
                'total' => $classrooms->count(),
            ],
        ]);
    }

    /**
     * Get a specific classroom with details
     */
    public function show(Classroom $classroom): JsonResponse
    {
        $classroom->load(['grade', 'viewerTokens', 'viewerSettings.allowedSubject', 'viewerSettings.allowedTeacher']);

        $activeTokens = $classroom->viewerTokens()
            ->where('is_active', true)
            ->get()
            ->map(function ($token) {
                return [
                    'id' => $token->id,
                    'is_active' => $token->is_active,
                    'expires_at' => $token->expires_at ? $token->expires_at->toISOString() : null,
                    'created_at' => $token->created_at ? $token->created_at->toISOString() : null,
                ];
            });

        $settings = $classroom->viewerSettings()
            ->where('is_enabled', true)
            ->get()
            ->map(function ($setting) {
                return [
                    'id' => $setting->id,
                    'allow_subject_id' => $setting->allow_subject_id,
                    'allow_subject' => $setting->allowedSubject ? [
                        'id' => $setting->allowedSubject->id,
                        'code' => $setting->allowedSubject->code,
                        'name_en' => $setting->allowedSubject->name_en,
                        'name_ar' => $setting->allowedSubject->name_ar,
                    ] : null,
                    'allow_teacher_id' => $setting->allow_teacher_id,
                    'allow_teacher' => $setting->allowedTeacher ? [
                        'id' => $setting->allowedTeacher->id,
                        'name_en' => $setting->allowedTeacher->name_en,
                        'name_ar' => $setting->allowedTeacher->name_ar,
                    ] : null,
                    'allow_file_type' => $setting->allow_file_type,
                    'is_enabled' => $setting->is_enabled,
                ];
            });

        return response()->json([
            'data' => [
                'id' => $classroom->id,
                'code' => $classroom->code,
                'name_en' => $classroom->name_en,
                'name_ar' => $classroom->name_ar,
                'grade_id' => $classroom->grade_id,
                'grade' => $classroom->grade ? [
                    'id' => $classroom->grade->id,
                    'code' => $classroom->grade->code,
                    'name_en' => $classroom->grade->name_en,
                    'name_ar' => $classroom->grade->name_ar,
                ] : null,
                'is_active' => $classroom->is_active,
                'tokens' => $activeTokens,
                'settings' => $settings,
                'created_at' => $classroom->created_at ? $classroom->created_at->toISOString() : null,
                'updated_at' => $classroom->updated_at ? $classroom->updated_at->toISOString() : null,
            ],
        ]);
    }

    /**
     * Create a new classroom
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:classrooms,code|max:50',
            'name_en' => 'required|string|max:255',
            'name_ar' => 'required|string|max:255',
            'grade_id' => 'nullable|exists:grades,id',
            'is_active' => 'boolean',
            'teaching_mode_enabled' => 'boolean',
        ]);

        $classroom = Classroom::create($validated);
        $adminClassroomsVersionKey = 'admin_classrooms_version';
        $currentAdminClassroomsVersion = Cache::get($adminClassroomsVersionKey, 1);
        Cache::forever($adminClassroomsVersionKey, ((int) $currentAdminClassroomsVersion) + 1);

        return response()->json([
            'data' => [
                'id' => $classroom->id,
                'code' => $classroom->code,
                'name_en' => $classroom->name_en,
                'name_ar' => $classroom->name_ar,
                'grade_id' => $classroom->grade_id,
                'is_active' => $classroom->is_active,
                'teaching_mode_enabled' => $classroom->teaching_mode_enabled ?? true,
            ],
            'message' => 'Classroom created successfully',
        ], 201);
    }

    /**
     * Update a classroom
     */
    public function update(Request $request, Classroom $classroom): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'sometimes|string|unique:classrooms,code,' . $classroom->id . '|max:50',
            'name_en' => 'sometimes|string|max:255',
            'name_ar' => 'sometimes|string|max:255',
            'grade_id' => 'nullable|exists:grades,id',
            'is_active' => 'boolean',
            'teaching_mode_enabled' => 'boolean',
        ]);

        $classroom->update($validated);
        $adminClassroomsVersionKey = 'admin_classrooms_version';
        $currentAdminClassroomsVersion = Cache::get($adminClassroomsVersionKey, 1);
        Cache::forever($adminClassroomsVersionKey, ((int) $currentAdminClassroomsVersion) + 1);

        return response()->json([
            'data' => [
                'id' => $classroom->id,
                'code' => $classroom->code,
                'name_en' => $classroom->name_en,
                'name_ar' => $classroom->name_ar,
                'grade_id' => $classroom->grade_id,
                'is_active' => $classroom->is_active,
                'teaching_mode_enabled' => $classroom->teaching_mode_enabled ?? true,
            ],
            'message' => 'Classroom updated successfully',
        ]);
    }

    /**
     * Delete a classroom
     */
    public function destroy(Classroom $classroom): JsonResponse
    {
        $classroom->delete();
        $adminClassroomsVersionKey = 'admin_classrooms_version';
        $currentAdminClassroomsVersion = Cache::get($adminClassroomsVersionKey, 1);
        Cache::forever($adminClassroomsVersionKey, ((int) $currentAdminClassroomsVersion) + 1);

        return response()->json([
            'message' => 'Classroom deleted successfully',
        ]);
    }

    /**
     * Generate a new viewer token for a classroom
     */
    public function generateToken(Request $request, Classroom $classroom): JsonResponse
    {
        $validated = $request->validate([
            'expires_at' => 'nullable|date|after:now',
        ]);

        $expiresAt = isset($validated['expires_at']) ? new \DateTime($validated['expires_at']) : null;

        // Generate token (returns model with plain_token property)
        $token = ViewerToken::generateToken(
            $classroom->code,
            null, // device_id
            $classroom->id,
            $expiresAt
        );

        // Get the plain token (stored temporarily in the model)
        $plainToken = $token->plain_token ?? null;
        $adminClassroomsVersionKey = 'admin_classrooms_version';
        $currentAdminClassroomsVersion = Cache::get($adminClassroomsVersionKey, 1);
        Cache::forever($adminClassroomsVersionKey, ((int) $currentAdminClassroomsVersion) + 1);

        return response()->json([
            'data' => [
                'token_id' => $token->id,
                'token' => $plainToken, // Return plain token only once
                'classroom_id' => $classroom->id,
                'expires_at' => $token->expires_at ? $token->expires_at->toISOString() : null,
                'created_at' => $token->created_at ? $token->created_at->toISOString() : null,
            ],
            'message' => 'Token generated successfully. Save this token securely - it will not be shown again.',
        ], 201);
    }

    /**
     * Revoke a viewer token
     */
    public function revokeToken(Classroom $classroom, ViewerToken $token): JsonResponse
    {
        if ($token->classroom_id !== $classroom->id) {
            return response()->json([
                'message' => 'Token does not belong to this classroom',
            ], 403);
        }

        $token->update(['is_active' => false]);
        $adminClassroomsVersionKey = 'admin_classrooms_version';
        $currentAdminClassroomsVersion = Cache::get($adminClassroomsVersionKey, 1);
        Cache::forever($adminClassroomsVersionKey, ((int) $currentAdminClassroomsVersion) + 1);

        return response()->json([
            'message' => 'Token revoked successfully',
        ]);
    }

    /**
     * Get viewer settings for a classroom
     */
    public function getSettings(Classroom $classroom): JsonResponse
    {
        $settings = $classroom->viewerSettings()
            ->with(['allowedSubject', 'allowedTeacher'])
            ->get()
            ->map(function ($setting) {
                return [
                    'id' => $setting->id,
                    'allow_subject_id' => $setting->allow_subject_id,
                    'allow_subject' => $setting->allowedSubject ? [
                        'id' => $setting->allowedSubject->id,
                        'code' => $setting->allowedSubject->code,
                        'name_en' => $setting->allowedSubject->name_en,
                        'name_ar' => $setting->allowedSubject->name_ar,
                    ] : null,
                    'allow_teacher_id' => $setting->allow_teacher_id,
                    'allow_teacher' => $setting->allowedTeacher ? [
                        'id' => $setting->allowedTeacher->id,
                        'name_en' => $setting->allowedTeacher->name_en,
                        'name_ar' => $setting->allowedTeacher->name_ar,
                    ] : null,
                    'allow_file_type' => $setting->allow_file_type,
                    'is_enabled' => $setting->is_enabled,
                    'created_at' => $setting->created_at ? $setting->created_at->toISOString() : null,
                ];
            });

        return response()->json([
            'data' => $settings,
            'meta' => [
                'total' => $settings->count(),
            ],
        ]);
    }

    /**
     * Create or update viewer settings for a classroom
     */
    public function updateSettings(Request $request, Classroom $classroom): JsonResponse
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.allow_subject_id' => 'nullable|exists:subjects,id',
            'settings.*.allow_teacher_id' => 'nullable|exists:teachers,id',
            'settings.*.allow_file_type' => 'nullable|in:pdf,video,image,exam,worksheet,presentation,document',
            'settings.*.is_enabled' => 'boolean',
        ]);

        DB::transaction(function () use ($classroom, $validated) {
            // Delete existing settings
            ClassroomViewerSetting::where('classroom_id', $classroom->id)->delete();

            // Create new settings
            foreach ($validated['settings'] as $setting) {
                ClassroomViewerSetting::create([
                    'classroom_id' => $classroom->id,
                    'allow_subject_id' => $setting['allow_subject_id'] ?? null,
                    'allow_teacher_id' => $setting['allow_teacher_id'] ?? null,
                    'allow_file_type' => $setting['allow_file_type'] ?? null,
                    'is_enabled' => $setting['is_enabled'] ?? true,
                ]);
            }
        });
        $adminClassroomsVersionKey = 'admin_classrooms_version';
        $currentAdminClassroomsVersion = Cache::get($adminClassroomsVersionKey, 1);
        Cache::forever($adminClassroomsVersionKey, ((int) $currentAdminClassroomsVersion) + 1);

        return response()->json([
            'message' => 'Settings updated successfully',
        ]);
    }

    /**
     * Get audit logs for a classroom
     */
    public function getAuditLogs(Request $request, Classroom $classroom): JsonResponse
    {
        $query = ViewerAuditLog::query()
            ->where('classroom_id', $classroom->id)
            ->select('id', 'action', 'subject_id', 'teacher_id', 'grade_id', 'file_id', 'viewer_ip', 'created_at')
            ->with([
                'subject:id,code,name_en,name_ar',
                'teacher:id,name_en,name_ar',
                'grade:id,code,name_en,name_ar',
                'file:id,file_name,file_type',
            ]);

        // Apply filters
        if ($request->has('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        if ($request->has('teacher_id')) {
            $query->where('teacher_id', $request->teacher_id);
        }

        if ($request->has('action')) {
            $query->where('action', $request->action);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $page = $request->get('page');
        $perPage = $request->get('per_page');

        if ($page !== null || $perPage !== null) {
            $perPageValue = (int) $request->get('per_page', 50);
            $perPageValue = max(1, min($perPageValue, 200));

            $cacheKey = 'classroom_audit_logs_' . $classroom->id . '_' . md5(json_encode($request->query()));
            $result = Cache::remember($cacheKey, 120, function () use ($query, $perPageValue) {
                return $query->orderBy('created_at', 'desc')->paginate($perPageValue);
            });

            $data = collect($result->items())->map(function ($log) {
                return [
                    'id' => $log->id,
                    'action' => $log->action,
                    'subject' => $log->subject ? [
                        'id' => $log->subject->id,
                        'code' => $log->subject->code,
                        'name_en' => $log->subject->name_en,
                        'name_ar' => $log->subject->name_ar,
                    ] : null,
                    'teacher' => $log->teacher ? [
                        'id' => $log->teacher->id,
                        'name_en' => $log->teacher->name_en,
                        'name_ar' => $log->teacher->name_ar,
                    ] : null,
                    'grade' => $log->grade ? [
                        'id' => $log->grade->id,
                        'code' => $log->grade->code,
                        'name_en' => $log->grade->name_en,
                        'name_ar' => $log->grade->name_ar,
                    ] : null,
                    'file' => $log->file ? [
                        'id' => $log->file->id,
                        'file_name' => $log->file->file_name,
                        'file_type' => $log->file->file_type,
                    ] : null,
                    'viewer_ip' => $log->viewer_ip,
                    'created_at' => $log->created_at ? $log->created_at->toISOString() : null,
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

        $limit = $request->get('limit', 100);
        $limit = min((int) $limit, 500);

        $cacheKey = 'classroom_audit_logs_limit_' . $classroom->id . '_' . $limit . '_' . md5(json_encode($request->query()));
        $logs = Cache::remember($cacheKey, 120, function () use ($query, $limit) {
            return $query->orderBy('created_at', 'desc')
                ->limit($limit)
                ->get();
        })->map(function ($log) {
            return [
                'id' => $log->id,
                'action' => $log->action,
                'subject' => $log->subject ? [
                    'id' => $log->subject->id,
                    'code' => $log->subject->code,
                    'name_en' => $log->subject->name_en,
                    'name_ar' => $log->subject->name_ar,
                ] : null,
                'teacher' => $log->teacher ? [
                    'id' => $log->teacher->id,
                    'name_en' => $log->teacher->name_en,
                    'name_ar' => $log->teacher->name_ar,
                ] : null,
                'grade' => $log->grade ? [
                    'id' => $log->grade->id,
                    'code' => $log->grade->code,
                    'name_en' => $log->grade->name_en,
                    'name_ar' => $log->grade->name_ar,
                ] : null,
                'file' => $log->file ? [
                    'id' => $log->file->id,
                    'file_name' => $log->file->file_name,
                    'file_type' => $log->file->file_type,
                ] : null,
                'viewer_ip' => $log->viewer_ip,
                'created_at' => $log->created_at ? $log->created_at->toISOString() : null,
            ];
        });

        return response()->json([
            'data' => $logs,
            'meta' => [
                'total' => $logs->count(),
            ],
        ]);
    }
}
