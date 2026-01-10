<?php

namespace App\Http\Controllers;

use App\Models\File;
use App\Models\Grade;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class FileController extends Controller
{
    private const ALLOWED_EXTENSIONS = [
        'pdf',
        'mp4',
        'avi',
        'mov',
        'wmv',
        'flv',
        'webm',
        'mkv', // Video formats
        'jpg',
        'jpeg',
        'png',
        'gif',
        'bmp', // Image formats
        'docx',
        'doc', // Word documents
        'pptx',
        'ppt', // PowerPoint presentations
        'xlsx',
        'xls', // Excel files
    ];
    private const MAX_FILE_SIZE_MB = 200; // 200MB
    private const MAX_FILE_SIZE_KB = 200 * 1024; // 200MB in KB (for Laravel validation)

    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|max:' . self::MAX_FILE_SIZE_KB,
            'grade_id' => 'required|exists:grades,id',
            'subject_id' => 'required|exists:subjects,id',
            'file_type' => 'nullable|in:pdf,video,image,exam,worksheet,presentation,document',
        ]);

        $teacher = $request->user();
        $grade = Grade::findOrFail($request->grade_id);
        $subject = Subject::findOrFail($request->subject_id);

        // Validate teacher has access to this grade and subject
        if (!$teacher->hasAccessToGradeAndSubject($grade->id, $subject->id)) {
            throw ValidationException::withMessages([
                'grade_id' => [
                    'You do not have access to upload files for this grade and subject combination.',
                    'ليس لديك صلاحية لرفع الملفات لهذا الصف والمادة.'
                ],
            ]);
        }

        $uploadedFile = $request->file('file');
        $extension = strtolower($uploadedFile->getClientOriginalExtension());

        // Auto-detect file type if not provided
        $fileType = $request->file_type;
        if (!$fileType) {
            $fileType = $this->detectFileType($extension);
        }

        // Validate file extension
        if (!in_array($extension, self::ALLOWED_EXTENSIONS)) {
            throw ValidationException::withMessages([
                'file' => ['File type not allowed. Allowed types: ' . implode(', ', self::ALLOWED_EXTENSIONS)],
            ]);
        }

        // Validate file size manually (in case PHP settings are different)
        $fileSizeMB = $uploadedFile->getSize() / 1024 / 1024;
        if ($fileSizeMB > self::MAX_FILE_SIZE_MB) {
            throw ValidationException::withMessages([
                'file' => ['File size exceeds maximum allowed size of ' . self::MAX_FILE_SIZE_MB . 'MB'],
            ]);
        }

        // Build storage path: /{grade_code}/{subject_code}/teacher_{teacher_id}/{file_type}/
        $storagePath = sprintf(
            '%s/%s/teacher_%d/%s',
            $grade->code,
            $subject->code,
            $teacher->id,
            $fileType
        );

        // Store file
        $storedPath = $uploadedFile->storeAs($storagePath, $uploadedFile->getClientOriginalName(), 'local');

        // Create file record
        $file = File::create([
            'teacher_id' => $teacher->id,
            'subject_id' => $subject->id,
            'grade_id' => $grade->id,
            'file_type' => $fileType,
            'file_name' => $uploadedFile->getClientOriginalName(),
            'file_path' => $storedPath,
            'file_size' => $uploadedFile->getSize(),
        ]);

        // Clear cache when files change
        Cache::forget('admin_stats');
        Cache::forget('teacher_stats_' . $teacher->id);
        $teacherFilesVersionKey = 'teacher_files_version_' . $teacher->id;
        $currentTeacherFilesVersion = Cache::get($teacherFilesVersionKey, 1);
        Cache::forever($teacherFilesVersionKey, ((int) $currentTeacherFilesVersion) + 1);
        $adminFilesVersionKey = 'admin_files_version';
        $currentAdminFilesVersion = Cache::get($adminFilesVersionKey, 1);
        Cache::forever($adminFilesVersionKey, ((int) $currentAdminFilesVersion) + 1);

        return response()->json([
            'message' => 'File uploaded successfully',
            'file' => $file,
        ], 201);
    }

    public function index(Teacher $teacher, Request $request): JsonResponse
    {
        $authTeacher = $request->user();

        if (!$authTeacher || (int) $authTeacher->id !== (int) $teacher->id) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $page = max(1, (int) $request->get('page', 1));
        $perPage = (int) $request->get('per_page', 30);
        $perPage = max(1, min($perPage, 200));

        $gradeId = $request->get('grade_id');
        $subjectId = $request->get('subject_id');
        $fileType = $request->get('file_type');

        $teacherFilesVersionKey = 'teacher_files_version_' . $teacher->id;
        $version = (int) Cache::get($teacherFilesVersionKey, 1);
        if ($version < 1) {
            $version = 1;
            Cache::forever($teacherFilesVersionKey, $version);
        }

        $cacheKey = sprintf(
            'teacher_files_v%d_%d_p%d_pp%d_g%s_s%s_t%s',
            $version,
            $teacher->id,
            $page,
            $perPage,
            $gradeId ?? 'any',
            $subjectId ?? 'any',
            $fileType ?? 'any'
        );

        $result = Cache::remember($cacheKey, 60, function () use ($teacher, $gradeId, $subjectId, $fileType, $perPage) {
            $query = File::query()
                ->where('teacher_id', $teacher->id)
                ->select('id', 'file_name', 'file_type', 'file_size', 'grade_id', 'subject_id', 'created_at')
                ->with([
                    'grade:id,name_en,name_ar',
                    'subject:id,name_en,name_ar',
                ])
                ->orderBy('created_at', 'desc');

            if ($gradeId) {
                $query->where('grade_id', $gradeId);
            }
            if ($subjectId) {
                $query->where('subject_id', $subjectId);
            }
            if ($fileType) {
                $query->where('file_type', $fileType);
            }

            return $query->paginate($perPage);
        });

        return response()->json([
            'data' => $result->items(),
            'meta' => [
                'total' => $result->total(),
                'current_page' => $result->currentPage(),
                'last_page' => $result->lastPage(),
                'per_page' => $result->perPage(),
            ],
        ]);
    }

    public function stats(Teacher $teacher, Request $request): JsonResponse
    {
        $authTeacher = $request->user();

        if (!$authTeacher || (int) $authTeacher->id !== (int) $teacher->id) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        $cacheKey = 'teacher_stats_' . $teacher->id;

        $stats = Cache::remember($cacheKey, 60, function () use ($teacher) {
            $baseQuery = File::where('teacher_id', $teacher->id);

            $filesCount = (clone $baseQuery)->count();
            $subjectsCount = (clone $baseQuery)->distinct('subject_id')->count('subject_id');
            $gradesCount = (clone $baseQuery)->distinct('grade_id')->count('grade_id');
            $lastActivityAt = (clone $baseQuery)->max('created_at');

            // Ensure lastActivityAt is a Carbon instance if it's a string
            if ($lastActivityAt && is_string($lastActivityAt)) {
                $lastActivityAt = \Carbon\Carbon::parse($lastActivityAt);
            }

            $subjects = Subject::query()
                ->select('subjects.id', 'subjects.name_en', 'subjects.name_ar')
                ->join('files', 'files.subject_id', '=', 'subjects.id')
                ->where('files.teacher_id', $teacher->id)
                ->distinct()
                ->orderBy('subjects.name_en')
                ->limit(100)
                ->get();

            $grades = Grade::query()
                ->select('grades.id', 'grades.name_en', 'grades.name_ar')
                ->join('files', 'files.grade_id', '=', 'grades.id')
                ->where('files.teacher_id', $teacher->id)
                ->distinct()
                ->orderBy('grades.name_en')
                ->limit(100)
                ->get();

            return [
                'files_count' => $filesCount,
                'subjects_count' => $subjectsCount,
                'grades_count' => $gradesCount,
                'last_activity_at' => $lastActivityAt?->toISOString(),
                'subjects' => $subjects,
                'grades' => $grades,
            ];
        });

        return response()->json([
            'data' => $stats,
        ]);
    }

    public function destroy(File $file, Request $request): JsonResponse
    {
        $teacher = $request->user();

        // Verify ownership
        if ($file->teacher_id !== $teacher->id) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        // Delete physical file
        if (Storage::disk('local')->exists($file->file_path)) {
            Storage::disk('local')->delete($file->file_path);
        }

        // Delete database record
        $file->delete();

        // Clear cache when files change
        Cache::forget('admin_stats');
        Cache::forget('teacher_stats_' . $teacher->id);
        $teacherFilesVersionKey = 'teacher_files_version_' . $teacher->id;
        $currentTeacherFilesVersion = Cache::get($teacherFilesVersionKey, 1);
        Cache::forever($teacherFilesVersionKey, ((int) $currentTeacherFilesVersion) + 1);
        $adminFilesVersionKey = 'admin_files_version';
        $currentAdminFilesVersion = Cache::get($adminFilesVersionKey, 1);
        Cache::forever($adminFilesVersionKey, ((int) $currentAdminFilesVersion) + 1);

        return response()->json([
            'message' => 'File deleted successfully',
        ]);
    }


    public function view($fileId, Request $request)
    {
        // Support both Bearer token and query string token
        $token = $request->bearerToken() ?? $request->query('token');

        if (!$token) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Verify token and get teacher
        $personalAccessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
        if (!$personalAccessToken) {
            return response()->json(['message' => 'Invalid token'], 401);
        }

        $teacher = $personalAccessToken->tokenable;

        // Get file
        $file = File::findOrFail($fileId);

        // Verify ownership
        if ($file->teacher_id !== $teacher->id) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        // Check if file exists
        if (!Storage::disk('local')->exists($file->file_path)) {
            return response()->json([
                'message' => 'File not found',
            ], 404);
        }

        $filePath = storage_path('app/' . $file->file_path);
        $mimeType = mime_content_type($filePath);

        return response()->file($filePath, [
            'Content-Type' => $mimeType,
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    public function download($fileId, Request $request)
    {
        // Support both Bearer token and query string token
        $token = $request->bearerToken() ?? $request->query('token');

        if (!$token) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Verify token and get teacher
        $personalAccessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
        if (!$personalAccessToken) {
            return response()->json(['message' => 'Invalid token'], 401);
        }

        $teacher = $personalAccessToken->tokenable;

        // Get file
        $file = File::findOrFail($fileId);

        // Verify ownership
        if ($file->teacher_id !== $teacher->id) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        // Check if file exists
        if (!Storage::disk('local')->exists($file->file_path)) {
            return response()->json([
                'message' => 'File not found',
            ], 404);
        }

        $filePath = storage_path('app/' . $file->file_path);
        return response()->download($filePath, $file->file_name);
    }

    /**
     * Detect file type based on file extension
     */
    private function detectFileType(string $extension): string
    {
        return match ($extension) {
            'pdf' => 'pdf',
            'mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv' => 'video',
            'jpg', 'jpeg', 'png', 'gif', 'bmp' => 'image',
            'pptx', 'ppt' => 'presentation',
            'docx', 'doc' => 'document',
            'xlsx', 'xls' => 'worksheet',
            default => 'worksheet', // Default fallback
        };
    }
}
