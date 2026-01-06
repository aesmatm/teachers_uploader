<?php

namespace App\Http\Middleware;

use App\Models\ViewerToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ViewerTokenGuard
{
    /**
     * Handle an incoming request.
     * Validate viewer token and ensure it belongs to an active classroom.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Get token from Authorization: Bearer header (preferred) or X-Viewer-Token (fallback)
        $authHeader = $request->header('Authorization');
        $token = null;
        
        if ($authHeader && str_starts_with($authHeader, 'Bearer ')) {
            $token = substr($authHeader, 7);
        } else {
            // Fallback to X-Viewer-Token for backward compatibility
            $token = $request->header('X-Viewer-Token');
        }

        // Allow access without token in development mode (for testing)
        $isDevelopment = app()->environment('local', 'development');
        
        if (!$token) {
            if ($isDevelopment) {
                return $next($request);
            }
            
            return response()->json([
                'message' => 'Viewer token is required',
                'error' => 'MISSING_TOKEN'
            ], 401);
        }

        // Verify token (this also updates last_used_at)
        $viewerToken = ViewerToken::verifyToken($token);

        if (!$viewerToken) {
            if ($isDevelopment) {
                return $next($request);
            }
            
            return response()->json([
                'message' => 'Invalid or expired viewer token',
                'error' => 'INVALID_TOKEN'
            ], 401);
        }

        // Check if token is still valid
        if (!$viewerToken->isValid()) {
            if ($isDevelopment) {
                return $next($request);
            }
            
            return response()->json([
                'message' => 'Viewer token is no longer active',
                'error' => 'TOKEN_INACTIVE'
            ], 401);
        }

        // Check if classroom is active (if token has classroom_id)
        if ($viewerToken->classroom_id) {
            $classroom = $viewerToken->classroom;
            if (!$classroom || !$classroom->is_active) {
                if ($isDevelopment) {
                    return $next($request);
                }
                
                return response()->json([
                    'message' => 'Classroom is disabled by administrator',
                    'error' => 'CLASSROOM_DISABLED'
                ], 403);
            }
            
            // Attach classroom to request
            $request->merge(['viewer_classroom' => $classroom]);
        }

        // Attach token to request for use in controllers
        $request->merge(['viewer_token' => $viewerToken]);

        return $next($request);
    }
}

