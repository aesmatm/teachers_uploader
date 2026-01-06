<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use App\Models\Teacher;
use App\Models\Grade;
use App\Models\File;
use App\Models\Classroom;
use App\Models\ClassroomViewerSetting;
use App\Models\ViewerAuditLog;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ViewerController extends Controller
{
    /**
     * Get classroom info including teaching mode status
     */
    public function classroomInfo(Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');

        if (!$classroom) {
            return response()->json([
                'data' => [
                    'teaching_mode_enabled' => false,
                ],
            ]);
        }

        return response()->json([
            'data' => [
                'classroom_id' => $classroom->id,
                'classroom_code' => $classroom->code,
                'teaching_mode_enabled' => $classroom->teaching_mode_enabled ?? true,
            ],
        ]);
    }

    /**
     * Get all subjects that have files
     * Applies classroom viewer settings filters
     */
    public function subjects(Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');

        // Get subjects that have files, with counts
        $subjectsQuery = Subject::select('subjects.*')
            ->selectRaw('(
                SELECT COUNT(DISTINCT teacher_id) 
                FROM files 
                WHERE files.subject_id = subjects.id
            ) as teachers_count')
            ->selectRaw('(
                SELECT COUNT(*) 
                FROM files 
                WHERE files.subject_id = subjects.id
            ) as files_count')
            ->whereExists(function ($query) use ($classroom) {
                $query->select(DB::raw(1))
                    ->from('files')
                    ->whereColumn('files.subject_id', 'subjects.id');

                // Apply classroom settings filters
                if ($classroom) {
                    $this->applyClassroomFilters($query, $classroom);
                }
            });

        // Apply classroom settings to subject list
        if ($classroom) {
            $subjectsQuery = $this->applyClassroomSubjectFilter($subjectsQuery, $classroom);
        }

        $subjects = $subjectsQuery->orderBy('name_en')
            ->get()
            ->map(function ($subject) {
                return [
                    'id' => $subject->id,
                    'code' => $subject->code,
                    'name_en' => $subject->name_en,
                    'name_ar' => $subject->name_ar,
                    'teachers_count' => (int) $subject->teachers_count,
                    'files_count' => (int) $subject->files_count,
                ];
            });

        // Log action
        if ($classroom) {
            $this->logAction($classroom, 'viewed', null, null, null, null, $request->ip());
        }

        return response()->json([
            'data' => $subjects,
            'meta' => [
                'total' => $subjects->count(),
                'teaching_mode_enabled' => $classroom ? ($classroom->teaching_mode_enabled ?? true) : false,
            ],
        ]);
    }

    /**
     * Get all grades that have files
     * Applies classroom viewer settings filters
     */
    public function grades(Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');

        $gradesQuery = Grade::select('grades.*')
            ->selectRaw('(
                SELECT COUNT(*)
                FROM files
                WHERE files.grade_id = grades.id
            ) as files_count')
            ->whereExists(function ($query) use ($classroom) {
                $query->select(DB::raw(1))
                    ->from('files')
                    ->whereColumn('files.grade_id', 'grades.id');

                if ($classroom) {
                    $this->applyClassroomFilters($query, $classroom);
                }
            });

        $grades = $gradesQuery->orderBy('name_en')
            ->get()
            ->map(function ($grade) {
                return [
                    'id' => $grade->id,
                    'code' => $grade->code,
                    'name_en' => $grade->name_en,
                    'name_ar' => $grade->name_ar,
                    'files_count' => (int) $grade->files_count,
                ];
            });

        if ($classroom) {
            $this->logAction($classroom, 'viewed', null, null, null, null, $request->ip());
        }

        return response()->json([
            'data' => $grades,
            'meta' => [
                'total' => $grades->count(),
            ],
        ]);
    }

    /**
     * Get subjects for a specific grade that have files
     * Applies classroom viewer settings filters
     */
    public function gradeSubjects(int $gradeId, Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');
        $grade = Grade::findOrFail($gradeId);

        $subjectsQuery = Subject::select('subjects.*')
            ->selectRaw('(
                SELECT COUNT(*)
                FROM files
                WHERE files.subject_id = subjects.id
                AND files.grade_id = ?
            ) as files_count', [$gradeId])
            ->whereExists(function ($query) use ($gradeId, $classroom) {
                $query->select(DB::raw(1))
                    ->from('files')
                    ->whereColumn('files.subject_id', 'subjects.id')
                    ->where('files.grade_id', $gradeId);

                if ($classroom) {
                    $this->applyClassroomFilters($query, $classroom);
                }
            });

        if ($classroom) {
            $subjectsQuery = $this->applyClassroomSubjectFilter($subjectsQuery, $classroom);
        }

        $subjects = $subjectsQuery->orderBy('name_en')
            ->get()
            ->map(function ($subject) {
                return [
                    'id' => $subject->id,
                    'code' => $subject->code,
                    'name_en' => $subject->name_en,
                    'name_ar' => $subject->name_ar,
                    'files_count' => (int) $subject->files_count,
                ];
            });

        if ($classroom) {
            $this->logAction($classroom, 'viewed', null, null, $gradeId, null, $request->ip());
        }

        return response()->json([
            'data' => $subjects,
            'meta' => [
                'grade_id' => $gradeId,
                'grade_code' => $grade->code,
                'grade_name_en' => $grade->name_en,
                'grade_name_ar' => $grade->name_ar,
                'total' => $subjects->count(),
            ],
        ]);
    }

    /**
     * Get teachers for a subject who have files
     * Applies classroom viewer settings filters
     */
    public function subjectTeachers(int $subjectId, Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');
        $gradeId = $request->get('grade_id');
        $subject = Subject::findOrFail($subjectId);

        // Check if subject is allowed for this classroom
        if ($classroom && !$this->isSubjectAllowed($classroom, $subjectId)) {
            return response()->json([
                'message' => 'Subject not allowed for this classroom',
                'error' => 'SUBJECT_NOT_ALLOWED'
            ], 403);
        }

        $teachersQuery = Teacher::select('teachers.*');
        
        if ($gradeId) {
            $teachersQuery->selectRaw('(
                SELECT COUNT(*) 
                FROM files 
                WHERE files.teacher_id = teachers.id 
                AND files.subject_id = ?
                AND files.grade_id = ?
            ) as files_count', [$subjectId, $gradeId]);
        } else {
            $teachersQuery->selectRaw('(
                SELECT COUNT(*) 
                FROM files 
                WHERE files.teacher_id = teachers.id 
                AND files.subject_id = ?
            ) as files_count', [$subjectId]);
        }
            
        $teachersQuery->whereExists(function ($query) use ($subjectId, $gradeId, $classroom) {
                $query->select(DB::raw(1))
                    ->from('files')
                    ->whereColumn('files.teacher_id', 'teachers.id')
                    ->where('files.subject_id', $subjectId);

                if ($gradeId) {
                    $query->where('files.grade_id', $gradeId);
                }

                // Apply classroom settings filters
                if ($classroom) {
                    $this->applyClassroomFilters($query, $classroom);
                }
            });

        // Apply classroom settings to teacher list
        if ($classroom) {
            $teachersQuery = $this->applyClassroomTeacherFilter($teachersQuery, $classroom);
        }

        $teachers = $teachersQuery->orderBy('name_en')
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name_en' => $teacher->name_en,
                    'name_ar' => $teacher->name_ar,
                    'files_count' => (int) $teacher->files_count,
                ];
            });

        // Log action
        if ($classroom) {
            $this->logAction($classroom, 'viewed', $subjectId, null, $gradeId, null, $request->ip());
        }

        return response()->json([
            'data' => $teachers,
            'meta' => [
                'subject_id' => $subjectId,
                'subject_code' => $subject->code,
                'subject_name_en' => $subject->name_en,
                'subject_name_ar' => $subject->name_ar,
                'grade_id' => $gradeId,
                'total' => $teachers->count(),
            ],
        ]);
    }

    /**
     * Get grades for a subject+teacher combination that have files
     * Applies classroom viewer settings filters
     */
    public function subjectTeacherGrades(int $subjectId, int $teacherId, Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');
        $subject = Subject::findOrFail($subjectId);
        $teacher = Teacher::findOrFail($teacherId);

        // Check if subject and teacher are allowed for this classroom
        if ($classroom) {
            if (!$this->isSubjectAllowed($classroom, $subjectId)) {
                return response()->json([
                    'message' => 'Subject not allowed for this classroom',
                    'error' => 'SUBJECT_NOT_ALLOWED'
                ], 403);
            }
            if (!$this->isTeacherAllowed($classroom, $teacherId)) {
                return response()->json([
                    'message' => 'Teacher not allowed for this classroom',
                    'error' => 'TEACHER_NOT_ALLOWED'
                ], 403);
            }
        }

        $gradesQuery = Grade::select('grades.*')
            ->selectRaw('(
                SELECT COUNT(*) 
                FROM files 
                WHERE files.grade_id = grades.id 
                AND files.subject_id = ? 
                AND files.teacher_id = ?
            ) as files_count', [$subjectId, $teacherId])
            ->whereExists(function ($query) use ($subjectId, $teacherId, $classroom) {
                $query->select(DB::raw(1))
                    ->from('files')
                    ->whereColumn('files.grade_id', 'grades.id')
                    ->where('files.subject_id', $subjectId)
                    ->where('files.teacher_id', $teacherId);

                // Apply classroom settings filters
                if ($classroom) {
                    $this->applyClassroomFilters($query, $classroom);
                }
            });

        $grades = $gradesQuery->orderBy('name_en')
            ->get()
            ->map(function ($grade) {
                return [
                    'id' => $grade->id,
                    'code' => $grade->code,
                    'name_en' => $grade->name_en,
                    'name_ar' => $grade->name_ar,
                    'files_count' => (int) $grade->files_count,
                ];
            });

        // Log action
        if ($classroom) {
            $this->logAction($classroom, 'viewed', $subjectId, $teacherId, null, null, $request->ip());
        }

        return response()->json([
            'data' => $grades,
            'meta' => [
                'subject_id' => $subjectId,
                'subject_code' => $subject->code,
                'subject_name_en' => $subject->name_en,
                'subject_name_ar' => $subject->name_ar,
                'teacher_id' => $teacherId,
                'teacher_name_en' => $teacher->name_en,
                'teacher_name_ar' => $teacher->name_ar,
                'total' => $grades->count(),
            ],
        ]);
    }

    /**
     * Get files with filters
     * Applies classroom viewer settings filters
     */
    public function files(Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');
        $query = File::with(['teacher', 'grade', 'subject']);

        if ($request->has('subject_id')) {
            $subjectId = $request->get('subject_id');

            // Check if subject is allowed for this classroom
            if ($classroom && !$this->isSubjectAllowed($classroom, $subjectId)) {
                return response()->json([
                    'message' => 'Subject not allowed for this classroom',
                    'error' => 'SUBJECT_NOT_ALLOWED'
                ], 403);
            }

            $query->where('subject_id', $subjectId);
        }

        if ($request->has('teacher_id')) {
            $teacherId = $request->get('teacher_id');

            // Check if teacher is allowed for this classroom
            if ($classroom && !$this->isTeacherAllowed($classroom, $teacherId)) {
                return response()->json([
                    'message' => 'Teacher not allowed for this classroom',
                    'error' => 'TEACHER_NOT_ALLOWED'
                ], 403);
            }

            $query->where('teacher_id', $teacherId);
        }

        if ($request->has('grade_id')) {
            $query->where('grade_id', $request->grade_id);
        }

        if ($request->has('file_type')) {
            $fileType = $request->get('file_type');

            // Check if file type is allowed for this classroom
            if ($classroom && !$this->isFileTypeAllowed($classroom, $fileType)) {
                return response()->json([
                    'message' => 'File type not allowed for this classroom',
                    'error' => 'FILE_TYPE_NOT_ALLOWED'
                ], 403);
            }

            $query->where('file_type', $fileType);
        }

        // Apply classroom settings filters
        if ($classroom) {
            $this->applyClassroomFilters($query, $classroom);
        }

        $files = $query->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($file) {
                return [
                    'id' => $file->id,
                    'file_name' => $file->file_name,
                    'file_type' => $file->file_type,
                    'file_size' => $file->file_size,
                    'local_path' => str_replace('/', '\\', storage_path('app/' . $file->file_path)),
                    'created_at' => $file->created_at ? $file->created_at->toISOString() : null,
                    'teacher' => $file->teacher ? [
                        'id' => $file->teacher->id,
                        'name_en' => $file->teacher->name_en,
                        'name_ar' => $file->teacher->name_ar,
                    ] : null,
                    'grade' => $file->grade ? [
                        'id' => $file->grade->id,
                        'code' => $file->grade->code,
                        'name_en' => $file->grade->name_en,
                        'name_ar' => $file->grade->name_ar,
                    ] : null,
                    'subject' => $file->subject ? [
                        'id' => $file->subject->id,
                        'code' => $file->subject->code,
                        'name_en' => $file->subject->name_en,
                        'name_ar' => $file->subject->name_ar,
                    ] : null,
                ];
            });

        // Log action
        if ($classroom) {
            $this->logAction(
                $classroom,
                'viewed',
                $request->get('subject_id'),
                $request->get('teacher_id'),
                $request->get('grade_id'),
                null,
                $request->ip()
            );
        }

        return response()->json([
            'data' => $files,
            'meta' => [
                'total' => $files->count(),
                'filters' => [
                    'subject_id' => $request->get('subject_id'),
                    'teacher_id' => $request->get('teacher_id'),
                    'grade_id' => $request->get('grade_id'),
                    'file_type' => $request->get('file_type'),
                ],
            ],
        ]);
    }

    /**
     * Stream file for viewing
     * Applies classroom viewer settings filters and logs action
     */
    public function streamFile(File $file, Request $request)
    {
        $classroom = $request->get('viewer_classroom');

        // Check if file is allowed for this classroom
        if ($classroom) {
            if (!$this->isFileAllowed($classroom, $file)) {
                return response()->json([
                    'message' => 'File not allowed for this classroom',
                    'error' => 'FILE_NOT_ALLOWED'
                ], 403);
            }
        }

        if (!$file->file_path || !Storage::disk('local')->exists($file->file_path)) {
            return response()->json([
                'message' => 'File not found',
            ], 404);
        }

        // Log action
        if ($classroom) {
            $this->logAction(
                $classroom,
                'streamed',
                $file->subject_id,
                $file->teacher_id,
                $file->grade_id,
                $file->id,
                $request->ip()
            );
        }

        $filePath = storage_path('app/' . $file->file_path);
        $mimeType = $this->getMimeType($file->file_type, $file->file_name);

        return response()->file($filePath, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline; filename="' . $file->file_name . '"',
        ]);
    }

    /**
     * Get MIME type based on file type and extension
     */
    private function getMimeType(string $fileType, string $fileName): string
    {
        $extension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

        $mimeTypes = [
            'pdf' => 'application/pdf',
            'video' => $this->getVideoMimeType($extension),
            'image' => $this->getImageMimeType($extension),
            'worksheet' => 'application/pdf',
            'exam' => 'application/pdf',
            'document' => in_array($extension, ['doc'])
                ? 'application/msword'
                : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'presentation' => in_array($extension, ['ppt'])
                ? 'application/vnd.ms-powerpoint'
                : 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        ];

        return $mimeTypes[$fileType] ?? 'application/octet-stream';
    }

    /**
     * Get video MIME type based on extension
     */
    private function getVideoMimeType(string $extension): string
    {
        return match ($extension) {
            'mp4' => 'video/mp4',
            'avi' => 'video/x-msvideo',
            'mov' => 'video/quicktime',
            'wmv' => 'video/x-ms-wmv',
            'flv' => 'video/x-flv',
            'webm' => 'video/webm',
            'mkv' => 'video/x-matroska',
            default => 'video/mp4',
        };
    }

    /**
     * Get image MIME type based on extension
     */
    private function getImageMimeType(string $extension): string
    {
        return match ($extension) {
            'jpg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'bmp' => 'image/bmp',
            default => 'image/jpeg',
        };
    }

    /**
     * Apply classroom viewer settings filters to a query
     */
    private function applyClassroomFilters($query, Classroom $classroom): void
    {
        $settings = ClassroomViewerSetting::where('classroom_id', $classroom->id)
            ->where('is_enabled', true)
            ->get();

        if ($settings->isEmpty()) {
            // No restrictions - allow all
            return;
        }

        // Collect allowed values
        $allowedSubjects = [];
        $allowedTeachers = [];
        $allowedFileTypes = [];

        foreach ($settings as $setting) {
            if ($setting->allow_subject_id) {
                $allowedSubjects[] = $setting->allow_subject_id;
            }
            if ($setting->allow_teacher_id) {
                $allowedTeachers[] = $setting->allow_teacher_id;
            }
            if ($setting->allow_file_type) {
                $allowedFileTypes[] = $setting->allow_file_type;
            }
        }

        // Apply filters (null = not restricted, so only filter if array is not empty)
        if (!empty($allowedSubjects)) {
            $query->whereIn('subject_id', $allowedSubjects);
        }
        if (!empty($allowedTeachers)) {
            $query->whereIn('teacher_id', $allowedTeachers);
        }
        if (!empty($allowedFileTypes)) {
            $query->whereIn('file_type', $allowedFileTypes);
        }
    }

    /**
     * Apply classroom subject filter
     */
    private function applyClassroomSubjectFilter($query, Classroom $classroom)
    {
        $settings = ClassroomViewerSetting::where('classroom_id', $classroom->id)
            ->where('is_enabled', true)
            ->whereNotNull('allow_subject_id')
            ->pluck('allow_subject_id')
            ->unique()
            ->toArray();

        if (!empty($settings)) {
            $query->whereIn('subjects.id', $settings);
        }

        return $query;
    }

    /**
     * Apply classroom teacher filter
     */
    private function applyClassroomTeacherFilter($query, Classroom $classroom)
    {
        $settings = ClassroomViewerSetting::where('classroom_id', $classroom->id)
            ->where('is_enabled', true)
            ->whereNotNull('allow_teacher_id')
            ->pluck('allow_teacher_id')
            ->unique()
            ->toArray();

        if (!empty($settings)) {
            $query->whereIn('teachers.id', $settings);
        }

        return $query;
    }

    /**
     * Check if subject is allowed for classroom
     */
    private function isSubjectAllowed(Classroom $classroom, int $subjectId): bool
    {
        $settings = ClassroomViewerSetting::where('classroom_id', $classroom->id)
            ->where('is_enabled', true)
            ->get();

        if ($settings->isEmpty()) {
            // No restrictions - allow all
            return true;
        }

        // Check if any setting allows this subject (null = allow all)
        $hasSubjectRestriction = $settings->whereNotNull('allow_subject_id')->isNotEmpty();

        if (!$hasSubjectRestriction) {
            // No subject restrictions
            return true;
        }

        // Check if this subject is explicitly allowed
        return $settings->where('allow_subject_id', $subjectId)->isNotEmpty();
    }

    /**
     * Check if teacher is allowed for classroom
     */
    private function isTeacherAllowed(Classroom $classroom, int $teacherId): bool
    {
        $settings = ClassroomViewerSetting::where('classroom_id', $classroom->id)
            ->where('is_enabled', true)
            ->get();

        if ($settings->isEmpty()) {
            // No restrictions - allow all
            return true;
        }

        // Check if any setting allows this teacher (null = allow all)
        $hasTeacherRestriction = $settings->whereNotNull('allow_teacher_id')->isNotEmpty();

        if (!$hasTeacherRestriction) {
            // No teacher restrictions
            return true;
        }

        // Check if this teacher is explicitly allowed
        return $settings->where('allow_teacher_id', $teacherId)->isNotEmpty();
    }

    /**
     * Check if file type is allowed for classroom
     */
    private function isFileTypeAllowed(Classroom $classroom, string $fileType): bool
    {
        $settings = ClassroomViewerSetting::where('classroom_id', $classroom->id)
            ->where('is_enabled', true)
            ->get();

        if ($settings->isEmpty()) {
            // No restrictions - allow all
            return true;
        }

        // Check if any setting allows this file type (null = allow all)
        $hasFileTypeRestriction = $settings->whereNotNull('allow_file_type')->isNotEmpty();

        if (!$hasFileTypeRestriction) {
            // No file type restrictions
            return true;
        }

        // Check if this file type is explicitly allowed
        return $settings->where('allow_file_type', $fileType)->isNotEmpty();
    }

    /**
     * Check if file is allowed for classroom
     */
    private function isFileAllowed(Classroom $classroom, File $file): bool
    {
        // Check subject
        if (!$this->isSubjectAllowed($classroom, $file->subject_id)) {
            return false;
        }

        // Check teacher
        if (!$this->isTeacherAllowed($classroom, $file->teacher_id)) {
            return false;
        }

        // Check file type
        if (!$this->isFileTypeAllowed($classroom, $file->file_type)) {
            return false;
        }

        return true;
    }

    /**
     * Log viewer action (including teaching mode events)
     */
    private function logAction(
        Classroom $classroom,
        string $action,
        ?int $subjectId = null,
        ?int $teacherId = null,
        ?int $gradeId = null,
        ?int $fileId = null,
        string $viewerIp = '0.0.0.0',
        ?string $teachingModeEvent = null
    ): void {
        ViewerAuditLog::create([
            'classroom_id' => $classroom->id,
            'subject_id' => $subjectId,
            'teacher_id' => $teacherId,
            'grade_id' => $gradeId,
            'file_id' => $fileId,
            'action' => $action,
            'viewer_ip' => $viewerIp,
        ]);
    }

    /**
     * Log teaching mode event
     */
    public function logTeachingModeEvent(Request $request): JsonResponse
    {
        $classroom = $request->get('viewer_classroom');
        $event = $request->input('event'); // 'started' or 'stopped'
        $fileId = $request->input('file_id');

        // Log request details for debugging
        Log::info('Teaching mode event request', [
            'event' => $event,
            'file_id' => $fileId,
            'has_classroom' => $classroom ? true : false,
            'classroom_id' => $classroom?->id,
            'token_present' => $request->has('viewer_token'),
        ]);

        if (!$classroom) {
            // In development, try to get classroom from token or create a default one
            if (app()->environment('local', 'development')) {
                $viewerToken = $request->get('viewer_token');
                if ($viewerToken && $viewerToken->classroom_id) {
                    $classroom = $viewerToken->classroom;
                } else {
                    // Fallback: get first active classroom
                    $classroom = Classroom::where('is_active', true)->first();
                }
            }

            if (!$classroom) {
                return response()->json([
                    'message' => 'Classroom not found',
                    'error' => 'CLASSROOM_NOT_FOUND'
                ], 404);
            }
        }

        // Check if teaching mode is enabled for this classroom
        if (!$classroom->teaching_mode_enabled) {
            return response()->json([
                'message' => 'Teaching mode is disabled for this classroom',
                'error' => 'TEACHING_MODE_DISABLED'
            ], 403);
        }

        // Log the event
        $this->logAction(
            $classroom,
            'viewed', // Use 'viewed' as base action, teaching mode is tracked separately
            null,
            null,
            null,
            $fileId,
            $request->ip(),
            $event
        );

        return response()->json([
            'message' => 'Teaching mode event logged',
        ]);
    }
}
