<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class RoleController extends Controller
{
    public function index(): JsonResponse
    {
        $roles = Role::withCount('permissions')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $roles,
        ]);
    }

    public function show(Role $role): JsonResponse
    {
        $role->load('permissions');

        return response()->json([
            'data' => $role,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:roles,code',
            'name_en' => 'required|string',
            'name_ar' => 'required|string',
            'description_en' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'is_system' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $role = Role::create($validated);
        Cache::forget('admin_stats');

        return response()->json([
            'message' => 'Role created successfully',
            'data' => $role,
        ], 201);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'sometimes|string|unique:roles,code,' . $role->id,
            'name_en' => 'sometimes|string',
            'name_ar' => 'sometimes|string',
            'description_en' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'is_system' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $role->update($validated);
        Cache::forget('admin_stats');

        return response()->json([
            'message' => 'Role updated successfully',
            'data' => $role,
        ]);
    }

    public function destroy(Role $role): JsonResponse
    {
        if ($role->is_system) {
            return response()->json([
                'message' => 'System roles cannot be deleted',
            ], 403);
        }

        $role->delete();
        Cache::forget('admin_stats');

        return response()->json([
            'message' => 'Role deleted successfully',
        ]);
    }

    public function getPermissions(Role $role): JsonResponse
    {
        $permissions = $role->permissions;

        return response()->json([
            'data' => $permissions,
        ]);
    }

    public function updatePermissions(Request $request, Role $role): JsonResponse
    {
        $validated = $request->validate([
            'permission_ids' => 'required|array',
            'permission_ids.*' => 'exists:permissions,id',
        ]);

        $role->permissions()->sync($validated['permission_ids']);

        return response()->json([
            'message' => 'Permissions updated successfully',
            'data' => $role->load('permissions'),
        ]);
    }
}
