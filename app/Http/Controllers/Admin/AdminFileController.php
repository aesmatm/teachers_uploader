<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class AdminFileController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = File::with(['teacher', 'grade', 'subject']);

        // Apply filters
        if ($request->has('teacher_id')) {
            $query->where('teacher_id', $request->teacher_id);
        }

        if ($request->has('grade_id')) {
            $query->where('grade_id', $request->grade_id);
        }

        if ($request->has('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        if ($request->has('file_type')) {
            $query->where('file_type', $request->file_type);
        }

        // Limit results and use select to reduce data transfer
        $limit = $request->get('limit', 100); // Default 100, max 500
        $limit = min($limit, 500); // Cap at 500
        
        $files = $query->select('files.*')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($file) {
                return [
                    'id' => $file->id,
                    'file_name' => $file->file_name,
                    'file_type' => $file->file_type,
                    'file_size' => $file->file_size,
                    'teacher' => $file->teacher ? [
                        'id' => $file->teacher->id,
                        'name_en' => $file->teacher->name_en,
                        'name_ar' => $file->teacher->name_ar,
                    ] : null,
                    'grade' => $file->grade ? [
                        'id' => $file->grade->id,
                        'name_en' => $file->grade->name_en,
                        'name_ar' => $file->grade->name_ar,
                    ] : null,
                    'subject' => $file->subject ? [
                        'id' => $file->subject->id,
                        'name_en' => $file->subject->name_en,
                        'name_ar' => $file->subject->name_ar,
                    ] : null,
                    'created_at' => $file->created_at,
                ];
            });

        return response()->json([
            'data' => $files,
        ]);
    }

    public function destroy(File $file): JsonResponse
    {
        // Delete physical file if exists
        if ($file->file_path && file_exists(storage_path('app/' . $file->file_path))) {
            unlink(storage_path('app/' . $file->file_path));
        }

        $file->delete();

        // Clear cache when files change
        Cache::forget('admin_stats');

        return response()->json([
            'message' => 'File deleted successfully',
        ]);
    }

    public function download(File $file, Request $request)
    {
        // Support both Bearer token and query string token for direct browser downloads
        $token = $request->bearerToken() ?? $request->query('token');
        
        if ($token) {
            // Verify token and get admin user
            $personalAccessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
            if ($personalAccessToken) {
                $tokenable = $personalAccessToken->tokenable;
                // Verify it's an AdminUser instance
                if ($tokenable && $tokenable instanceof \App\Models\AdminUser) {
                    // Token is valid and belongs to admin - proceed with download
                } else {
                    return response()->json([
                        'message' => 'Unauthorized',
                    ], 401);
                }
            } else {
                return response()->json([
                    'message' => 'Invalid token',
                ], 401);
            }
        }
        // If no token provided, middleware will handle authentication

        // Check if file exists
        if (!$file->file_path || !file_exists(storage_path('app/' . $file->file_path))) {
            return response()->json([
                'message' => 'File not found',
            ], 404);
        }

        $filePath = storage_path('app/' . $file->file_path);
        return response()->download($filePath, $file->file_name);
    }
}

