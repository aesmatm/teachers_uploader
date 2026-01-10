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
        $query = File::query()
            ->select('id', 'file_name', 'file_type', 'file_size', 'teacher_id', 'grade_id', 'subject_id', 'created_at')
            ->with([
                'teacher:id,name_en,name_ar',
                'grade:id,name_en,name_ar',
                'subject:id,name_en,name_ar',
            ]);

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

        $page = $request->get('page');
        $perPage = $request->get('per_page');
        $limit = $request->get('limit');

        if ($page !== null || $perPage !== null) {
            $pageValue = max(1, (int) $request->get('page', 1));
            $perPageValue = (int) $request->get('per_page', 50);
            $perPageValue = max(1, min($perPageValue, 200));

            $adminFilesVersionKey = 'admin_files_version';
            $version = (int) Cache::get($adminFilesVersionKey, 1);
            if ($version < 1) {
                $version = 1;
                Cache::forever($adminFilesVersionKey, $version);
            }

            $cacheKey = 'admin_files_v' . $version . '_' . md5(json_encode($request->query()));
            $result = Cache::remember($cacheKey, 60, function () use ($query, $perPageValue) {
                return $query->orderBy('created_at', 'desc')->paginate($perPageValue);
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

        $limitValue = (int) ($limit ?? 100);
        $limitValue = max(1, min($limitValue, 500));
        $files = $query->orderBy('created_at', 'desc')->limit($limitValue)->get();

        return response()->json([
            'data' => $files,
            'meta' => [
                'limit' => $limitValue,
            ],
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
        $adminFilesVersionKey = 'admin_files_version';
        $currentAdminFilesVersion = Cache::get($adminFilesVersionKey, 1);
        Cache::forever($adminFilesVersionKey, ((int) $currentAdminFilesVersion) + 1);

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

