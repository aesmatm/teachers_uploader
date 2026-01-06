<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\File;
use App\Models\AdminUser;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AdminStatsController extends Controller
{
    public function index(): JsonResponse
    {
        // Cache stats for 5 minutes to improve performance
        $stats = Cache::remember('admin_stats', 300, function () {
            // Use single query with raw counts for better performance
            return [
                'total_teachers' => DB::table('teachers')->count(),
                'total_files' => DB::table('files')->count(),
                'total_admin_users' => DB::table('admin_users')->count(),
                'total_roles' => DB::table('roles')->count(),
                'total_permissions' => DB::table('permissions')->count(),
            ];
        });

        return response()->json([
            'stats' => $stats,
        ]);
    }
}

