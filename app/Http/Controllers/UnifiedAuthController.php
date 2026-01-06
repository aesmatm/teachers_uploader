<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use App\Models\AdminUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class UnifiedAuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'sometimes|email|required_without:username',
            'username' => 'sometimes|string|required_without:email',
            'password' => 'required',
        ]);

        // Try to find as AdminUser first (only if email provided)
        $adminUser = $request->filled('email')
            ? AdminUser::where('email', $request->email)->first()
            : null;
        
        if ($adminUser && Hash::check($request->password, $adminUser->password)) {
            if (!$adminUser->is_active) {
                throw ValidationException::withMessages([
                    'email' => ['Your account has been disabled.'],
                ]);
            }

            $adminUser->update(['last_login_at' => now()]);
            $token = $adminUser->createToken('admin-token', ['admin:*'])->plainTextToken;
            $adminUser->load('roles');

            return response()->json([
                'token' => $token,
                'user_type' => 'admin',
                'user' => [
                    'id' => $adminUser->id,
                    'name_en' => $adminUser->name_en,
                    'name_ar' => $adminUser->name_ar,
                    'email' => $adminUser->email,
                    'is_active' => $adminUser->is_active,
                    'last_login_at' => $adminUser->last_login_at?->toISOString(),
                    'roles' => $adminUser->roles->map(function ($role) {
                        return [
                            'id' => $role->id,
                            'code' => $role->code,
                            'name_en' => $role->name_en,
                            'name_ar' => $role->name_ar,
                        ];
                    }),
                    'permissions' => $adminUser->getPermissionsList(),
                ],
            ]);
        }

        // Try to find as Teacher (by username)
        $teacher = $request->filled('username')
            ? Teacher::where('username', $request->username)->first()
            : null;

        if ($teacher && Hash::check($request->password, $teacher->password)) {
            $token = $teacher->createToken('auth-token')->plainTextToken;

            return response()->json([
                'token' => $token,
                'user_type' => 'teacher',
                'user' => [
                    'id' => $teacher->id,
                    'name_en' => $teacher->name_en,
                    'name_ar' => $teacher->name_ar,
                    'username' => $teacher->username,
                    'email' => $teacher->email,
                    'avatar' => $teacher->avatar ? \Illuminate\Support\Facades\Storage::url($teacher->avatar) : null,
                ],
            ]);
        }

        // If neither found, throw validation error
        throw ValidationException::withMessages([
            $request->filled('email') ? 'email' : 'username' => ['The provided credentials are incorrect.'],
        ]);
    }
}

