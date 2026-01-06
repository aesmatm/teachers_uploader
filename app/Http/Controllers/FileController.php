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
        'mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', // Video formats
        'jpg', 'jpeg', 'png', 'gif', 'bmp', // Image formats
        'docx', 'doc', // Word documents
        'pptx', 'ppt', // PowerPoint presentations
        'xlsx', 'xls', // Excel files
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

        return response()->json([
            'message' => 'File uploaded successfully',
            'file' => $file,
        ], 201);
    }

    public function index(Teacher $teacher): JsonResponse
    {
        $files = File::where('teacher_id', $teacher->id)
            ->select('id', 'file_name', 'file_type', 'file_size', 'grade_id', 'subject_id', 'created_at')
            ->with(['grade:id,name_en,name_ar', 'subject:id,name_en,name_ar'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($files);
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

