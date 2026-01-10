<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\AdminUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ActivityLog::query()
            ->where('actor_type', 'admin')
            ->orderBy('created_at', 'desc');

        // Filter by admin user
        if ($request->has('admin_user_id')) {
            $query->where('actor_id', $request->admin_user_id);
        }

        // Filter by action
        if ($request->has('action_code')) {
            $query->where('action_code', $request->action_code);
        }

        // Filter by date range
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

            $result = $query->paginate($perPageValue);
            $logs = collect($result->items());

            $adminUserIds = $logs->pluck('actor_id')->unique()->filter();
            $adminUsers = AdminUser::whereIn('id', $adminUserIds)->get()->keyBy('id');

            $data = $logs->map(function ($log) use ($adminUsers) {
                $adminUser = $adminUsers->get($log->actor_id);

                return [
                    'id' => $log->id,
                    'admin_user' => $adminUser ? [
                        'id' => $adminUser->id,
                        'name_en' => $adminUser->name_en,
                        'name_ar' => $adminUser->name_ar,
                    ] : null,
                    'action' => $log->action_code,
                    'entity_type' => $log->meta_json['entity_type'] ?? null,
                    'entity_id' => $log->meta_json['entity_id'] ?? null,
                    'created_at' => $log->created_at ? $log->created_at->toISOString() : now()->toISOString(),
                    'ip_address' => $log->ip_address,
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

        $limit = (int) $request->get('limit', 50);
        $limit = max(1, min($limit, 200));
        $logs = $query->limit($limit)->get();

        // Load admin users in batch to avoid N+1 queries
        $adminUserIds = $logs->pluck('actor_id')->unique()->filter();
        $adminUsers = AdminUser::whereIn('id', $adminUserIds)->get()->keyBy('id');
        
        $logs = $logs->map(function ($log) use ($adminUsers) {
            $adminUser = $adminUsers->get($log->actor_id);
            
            return [
                'id' => $log->id,
                'admin_user' => $adminUser ? [
                    'id' => $adminUser->id,
                    'name_en' => $adminUser->name_en,
                    'name_ar' => $adminUser->name_ar,
                ] : null,
                'action' => $log->action_code,
                'entity_type' => $log->meta_json['entity_type'] ?? null,
                'entity_id' => $log->meta_json['entity_id'] ?? null,
                'created_at' => $log->created_at ? $log->created_at->toISOString() : now()->toISOString(),
                'ip_address' => $log->ip_address,
            ];
        });

        return response()->json([
            'data' => $logs,
            'total' => $logs->count(),
        ]);
    }
}

