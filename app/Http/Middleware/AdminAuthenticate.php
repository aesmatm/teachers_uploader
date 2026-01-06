<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class AdminAuthenticate
{
    public function handle(Request $request, Closure $next): Response
    {
        // Get the bearer token from request
        $bearerToken = $request->bearerToken();

        if (!$bearerToken) {
            Log::warning('AdminAuthenticate: No bearer token provided');
            return response()->json([
                'message' => 'Unauthenticated. Token required.',
            ], 401);
        }

        // Find the token in personal_access_tokens table
        $accessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($bearerToken);

        if (!$accessToken) {
            Log::warning('AdminAuthenticate: Token not found', [
                'token_preview' => substr($bearerToken, 0, 20) . '...',
            ]);
            return response()->json([
                'message' => 'Unauthenticated. Invalid token.',
            ], 401);
        }

        // Get the tokenable model (could be AdminUser or Teacher)
        $tokenable = $accessToken->tokenable;

        // Verify it's an AdminUser instance (not Teacher)
        if (!$tokenable || !($tokenable instanceof \App\Models\AdminUser)) {
            Log::warning('AdminAuthenticate: Token belongs to non-admin user', [
                'tokenable_type' => $tokenable ? get_class($tokenable) : 'null',
                'tokenable_id' => $tokenable?->id,
            ]);
            return response()->json([
                'message' => 'Unauthenticated. Admin access required.',
            ], 401);
        }

        // Verify token has admin ability
        if (!$accessToken->can('admin:*')) {
            Log::warning('AdminAuthenticate: Token missing admin ability', [
                'abilities' => $accessToken->abilities ?? [],
            ]);
            return response()->json([
                'message' => 'Invalid token type. Admin token required.',
            ], 401);
        }

        // Set the user on the request so controllers can access it
        $request->setUserResolver(function () use ($tokenable) {
            return $tokenable;
        });

        // Debug logging
        Log::info('AdminAuthenticate: Success', [
            'user_id' => $tokenable->id,
            'user_email' => $tokenable->email,
            'token_preview' => substr($bearerToken, 0, 20) . '...',
        ]);

        return $next($request);
    }
}
