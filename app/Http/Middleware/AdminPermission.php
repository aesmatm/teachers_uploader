<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\AdminUser;

class AdminPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        // 1️⃣ التأكد إن المستخدم متوثق
        $user = $request->user();

        if (!$user || !($user instanceof AdminUser)) {
            return response()->json([
                'message' => 'Unauthenticated',
            ], 401);
        }

        // 2️⃣ فحص التوكن (لو الطلب API)
        // Sanctum لا يدعم wildcard abilities
        $token = $user->currentAccessToken();

        if ($token && !$token->can('admin')) {
            return response()->json([
                'message' => 'Invalid token type',
            ], 401);
        }

        // 3️⃣ فحص الصلاحية المطلوبة
        if (empty($permission) || !$user->hasPermission($permission)) {
            return response()->json([
                'message' => 'You do not have permission to perform this action',
            ], 403);
        }

        // 4️⃣ السماح بالمرور
        return $next($request);
    }
}
