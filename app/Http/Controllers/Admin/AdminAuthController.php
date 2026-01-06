<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminAuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $admin = AdminUser::where('email', $request->email)->first();

        if (!$admin || !Hash::check($request->password, $admin->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if (!$admin->is_active) {
            throw ValidationException::withMessages([
                'email' => ['Your account has been disabled.'],
            ]);
        }

        // Update last login
        $admin->update(['last_login_at' => now()]);

        // Create token with admin ability
        $token = $admin->createToken('admin-token', ['admin:*'])->plainTextToken;

        // Load roles and permissions
        $admin->load('roles');

        return response()->json([
            'token' => $token,
            'admin' => [
                'id' => $admin->id,
                'name_en' => $admin->name_en,
                'name_ar' => $admin->name_ar,
                'email' => $admin->email,
                'is_active' => $admin->is_active,
                'last_login_at' => $admin->last_login_at?->toISOString(),
                'roles' => $admin->roles->map(function ($role) {
                    return [
                        'id' => $role->id,
                        'code' => $role->code,
                        'name_en' => $role->name_en,
                        'name_ar' => $role->name_ar,
                    ];
                }),
                'permissions' => $admin->getPermissionsList(),
            ],
        ]);
    }

    public function logout(Request $request)
    {
        // Revoke current token
        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    public function me(Request $request)
    {
        $admin = $request->user();
        $admin->load('roles');

        return response()->json([
            'admin' => [
                'id' => $admin->id,
                'name_en' => $admin->name_en,
                'name_ar' => $admin->name_ar,
                'email' => $admin->email,
                'is_active' => $admin->is_active,
                'last_login_at' => $admin->last_login_at?->toISOString(),
                'roles' => $admin->roles->map(function ($role) {
                    return [
                        'id' => $role->id,
                        'code' => $role->code,
                        'name_en' => $role->name_en,
                        'name_ar' => $role->name_ar,
                    ];
                }),
                'permissions' => $admin->getPermissionsList(),
            ],
        ]);
    }
}
