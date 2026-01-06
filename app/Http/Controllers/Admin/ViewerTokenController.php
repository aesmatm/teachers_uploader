<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ViewerToken;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ViewerTokenController extends Controller
{
    /**
     * List all viewer tokens
     * GET /api/admin/viewer-tokens
     */
    public function index(Request $request): JsonResponse
    {
        $query = ViewerToken::with('classroom');

        // Filters
        if ($request->has('classroom_code')) {
            $query->where('classroom_code', $request->classroom_code);
        }

        if ($request->has('device_id')) {
            $query->where('device_id', $request->device_id);
        }

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $tokens = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 50));

        return response()->json([
            'data' => $tokens->items(),
            'meta' => [
                'current_page' => $tokens->currentPage(),
                'last_page' => $tokens->lastPage(),
                'per_page' => $tokens->perPage(),
                'total' => $tokens->total(),
            ],
        ]);
    }

    /**
     * Deactivate a viewer token
     * PATCH /api/admin/viewer-tokens/{id}/deactivate
     */
    public function deactivate(int $id): JsonResponse
    {
        $token = ViewerToken::find($id);

        if (!$token) {
            return response()->json([
                'message' => 'Token not found',
                'error' => 'TOKEN_NOT_FOUND'
            ], 404);
        }

        $token->update(['is_active' => false]);

        return response()->json([
            'message' => 'Token deactivated successfully',
        ]);
    }
}

