<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class PermissionController extends Controller
{
    public function index(): JsonResponse
    {
        $permissions = Permission::orderBy('group_key')
            ->orderBy('code')
            ->get();

        return response()->json([
            'data' => $permissions,
        ]);
    }

    public function show(Permission $permission): JsonResponse
    {
        return response()->json([
            'data' => $permission,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:permissions,code',
            'group_key' => 'required|string',
            'label_en' => 'required|string',
            'label_ar' => 'required|string',
            'description_en' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'is_system' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $permission = Permission::create($validated);
        Cache::forget('admin_stats');

        return response()->json([
            'message' => 'Permission created successfully',
            'data' => $permission,
        ], 201);
    }

    public function update(Request $request, Permission $permission): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'sometimes|string|unique:permissions,code,' . $permission->id,
            'group_key' => 'sometimes|string',
            'label_en' => 'sometimes|string',
            'label_ar' => 'sometimes|string',
            'description_en' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'is_system' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $permission->update($validated);
        Cache::forget('admin_stats');

        return response()->json([
            'message' => 'Permission updated successfully',
            'data' => $permission,
        ]);
    }

    public function destroy(Permission $permission): JsonResponse
    {
        if ($permission->is_system) {
            return response()->json([
                'message' => 'System permissions cannot be deleted',
            ], 403);
        }

        $permission->delete();
        Cache::forget('admin_stats');

        return response()->json([
            'message' => 'Permission deleted successfully',
        ]);
    }
}

