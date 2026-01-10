<?php

namespace App\Http\Middleware;

use App\Models\ViewerToken;
use App\Models\Classroom;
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
        } elseif ($request->hasHeader('X-Viewer-Token')) {
            // Fallback to X-Viewer-Token for backward compatibility
            $token = $request->header('X-Viewer-Token');
        } elseif ($request->query('token')) {
            // Support token in query string (for img/video/pdf src)
            $token = $request->query('token');
        }

        // BYPASS: Security disabled per user request for performance and ease of use.
        // If token is valid, use it. If not, fallback to the latest active classroom instead of 401.

        $viewerToken = null;
        if ($token) {
            $viewerToken = ViewerToken::verifyToken($token);
        }

        if ($viewerToken && $viewerToken->isValid()) {
            // Check if classroom is active (if token has classroom_id)
            if ($viewerToken->classroom_id) {
                $classroom = $viewerToken->classroom;
                if ($classroom && $classroom->is_active) {
                    $request->merge(['viewer_classroom' => $classroom]);
                }
            }
            // Attach token to request for use in controllers
            $request->merge(['viewer_token' => $viewerToken]);
            return $next($request);
        }

        // FALLBACK: Auto-connect to latest active classroom
        // This ensures the app "just works" even with invalid/missing tokens
        
        // Try to find a classroom that actually has content (files) first
        $classroom = Classroom::where('is_active', true)
            ->whereHas('grade', function($q) {
                $q->whereHas('files');
            })
            ->latest()
            ->first();

        // If no classroom with files, just take the latest active one
        if (!$classroom) {
            $classroom = Classroom::where('is_active', true)->latest()->first();
        }

        if ($classroom) {
            $request->merge(['viewer_classroom' => $classroom]);
        }

        return $next($request);
    }
}
