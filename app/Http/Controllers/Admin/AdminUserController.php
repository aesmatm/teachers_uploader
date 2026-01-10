<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    /**
     * Display a listing of admin users
     */
    public function index(Request $request): JsonResponse
    {
        $query = AdminUser::query()
            ->select('id', 'name_en', 'name_ar', 'email', 'is_active', 'last_login_at', 'created_at')
            ->with(['roles:id,name_en,name_ar'])
            ->orderBy('created_at', 'desc');

        $page = $request->get('page');
        $perPage = $request->get('per_page');

        if ($page !== null || $perPage !== null) {
            $perPageValue = (int) $request->get('per_page', 50);
            $perPageValue = max(1, min($perPageValue, 200));

            $adminUsersVersionKey = 'admin_users_version';
            $version = (int) Cache::get($adminUsersVersionKey, 1);
            if ($version < 1) {
                $version = 1;
                Cache::forever($adminUsersVersionKey, $version);
            }

            $cacheKey = 'admin_users_v' . $version . '_' . md5(json_encode($request->query()));
            $result = Cache::remember($cacheKey, 60, function () use ($query, $perPageValue) {
                return $query->paginate($perPageValue);
            });

            $data = collect($result->items())->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name_en' => $user->name_en,
                    'name_ar' => $user->name_ar,
                    'email' => $user->email,
                    'is_active' => $user->is_active,
                    'last_login_at' => $user->last_login_at?->toISOString(),
                    'roles' => $user->roles->map(function ($role) {
                        return [
                            'id' => $role->id,
                            'name_en' => $role->name_en,
                            'name_ar' => $role->name_ar,
                        ];
                    }),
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

        $users = $query->get();

        return response()->json([
            'data' => $users->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name_en' => $user->name_en,
                    'name_ar' => $user->name_ar,
                    'email' => $user->email,
                    'is_active' => $user->is_active,
                    'last_login_at' => $user->last_login_at?->toISOString(),
                    'roles' => $user->roles->map(function ($role) {
                        return [
                            'id' => $role->id,
                            'name_en' => $role->name_en,
                            'name_ar' => $role->name_ar,
                        ];
                    }),
                ];
            }),
        ]);
    }

    /**
     * Store a newly created admin user
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name_en' => 'required|string|max:255',
            'name_ar' => 'required|string|max:255',
            'email' => 'required|email|unique:admin_users,email',
            'password' => 'required|string|min:8',
            'role_ids' => 'nullable|array',
            'role_ids.*' => 'exists:roles,id',
        ]);

        $user = AdminUser::create([
            'name_en' => $validated['name_en'],
            'name_ar' => $validated['name_ar'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'is_active' => true,
        ]);
        Cache::forget('admin_stats');
        $adminUsersVersionKey = 'admin_users_version';
        $currentAdminUsersVersion = Cache::get($adminUsersVersionKey, 1);
        Cache::forever($adminUsersVersionKey, ((int) $currentAdminUsersVersion) + 1);

        if (isset($validated['role_ids'])) {
            $user->roles()->sync($validated['role_ids']);
        }

        $user->load('roles');

        return response()->json([
            'message' => 'Admin user created successfully',
            'data' => [
                'id' => $user->id,
                'name_en' => $user->name_en,
                'name_ar' => $user->name_ar,
                'email' => $user->email,
                'is_active' => $user->is_active,
                'roles' => $user->roles->map(function ($role) {
                    return [
                        'id' => $role->id,
                        'name_en' => $role->name_en,
                        'name_ar' => $role->name_ar,
                    ];
                }),
            ],
        ], 201);
    }

    /**
     * Display the specified admin user
     */
    public function show(AdminUser $user)
    {
        $user->load('roles');

        return response()->json([
            'data' => [
                'id' => $user->id,
                'name_en' => $user->name_en,
                'name_ar' => $user->name_ar,
                'email' => $user->email,
                'is_active' => $user->is_active,
                'last_login_at' => $user->last_login_at?->toISOString(),
                'roles' => $user->roles->map(function ($role) {
                    return [
                        'id' => $role->id,
                        'code' => $role->code,
                        'name_en' => $role->name_en,
                        'name_ar' => $role->name_ar,
                    ];
                }),
                'permissions' => $user->getPermissionsList(),
            ],
        ]);
    }

    /**
     * Update the specified admin user
     */
    public function update(Request $request, AdminUser $user)
    {
        $validated = $request->validate([
            'name_en' => 'sometimes|required|string|max:255',
            'name_ar' => 'sometimes|required|string|max:255',
            'email' => ['sometimes', 'required', 'email', Rule::unique('admin_users')->ignore($user->id)],
            'password' => 'sometimes|nullable|string|min:8',
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);
        $user->load('roles');
        $adminUsersVersionKey = 'admin_users_version';
        $currentAdminUsersVersion = Cache::get($adminUsersVersionKey, 1);
        Cache::forever($adminUsersVersionKey, ((int) $currentAdminUsersVersion) + 1);

        return response()->json([
            'message' => 'Admin user updated successfully',
            'data' => [
                'id' => $user->id,
                'name_en' => $user->name_en,
                'name_ar' => $user->name_ar,
                'email' => $user->email,
                'is_active' => $user->is_active,
                'roles' => $user->roles->map(function ($role) {
                    return [
                        'id' => $role->id,
                        'name_en' => $role->name_en,
                        'name_ar' => $role->name_ar,
                    ];
                }),
            ],
        ]);
    }

    /**
     * Disable or enable an admin user
     */
    public function disable(Request $request, AdminUser $user)
    {
        $validated = $request->validate([
            'is_active' => 'required|boolean',
        ]);

        $user->update(['is_active' => $validated['is_active']]);
        $adminUsersVersionKey = 'admin_users_version';
        $currentAdminUsersVersion = Cache::get($adminUsersVersionKey, 1);
        Cache::forever($adminUsersVersionKey, ((int) $currentAdminUsersVersion) + 1);

        return response()->json([
            'message' => $validated['is_active'] ? 'Admin user enabled successfully' : 'Admin user disabled successfully',
            'data' => [
                'id' => $user->id,
                'is_active' => $user->is_active,
            ],
        ]);
    }

    /**
     * Reset password for an admin user
     */
    public function resetPassword(Request $request, AdminUser $user)
    {
        $validated = $request->validate([
            'new_password' => 'required|string|min:8',
        ]);

        $user->update([
            'password' => Hash::make($validated['new_password']),
        ]);
        $adminUsersVersionKey = 'admin_users_version';
        $currentAdminUsersVersion = Cache::get($adminUsersVersionKey, 1);
        Cache::forever($adminUsersVersionKey, ((int) $currentAdminUsersVersion) + 1);

        return response()->json([
            'message' => 'Password reset successfully',
        ]);
    }

    /**
     * Update roles for an admin user
     */
    public function updateRoles(Request $request, AdminUser $user)
    {
        $validated = $request->validate([
            'role_ids' => 'required|array',
            'role_ids.*' => 'exists:roles,id',
        ]);

        $user->roles()->sync($validated['role_ids']);
        $user->load('roles');
        $adminUsersVersionKey = 'admin_users_version';
        $currentAdminUsersVersion = Cache::get($adminUsersVersionKey, 1);
        Cache::forever($adminUsersVersionKey, ((int) $currentAdminUsersVersion) + 1);

        return response()->json([
            'message' => 'Roles updated successfully',
            'data' => [
                'id' => $user->id,
                'roles' => $user->roles->map(function ($role) {
                    return [
                        'id' => $role->id,
                        'name_en' => $role->name_en,
                        'name_ar' => $role->name_ar,
                    ];
                }),
            ],
        ]);
    }
}
