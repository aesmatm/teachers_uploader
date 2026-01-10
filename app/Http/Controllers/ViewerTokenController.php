<?php

namespace App\Http\Controllers;

use App\Models\ViewerToken;
use App\Models\Classroom;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class ViewerTokenController extends Controller
{
    /**
     * Issue a new viewer token
     * POST /api/viewer/tokens/issue
     */
    public function issue(Request $request): JsonResponse
    {
        // BYPASS: Validation relaxed for ease of use
        /*
        $validator = Validator::make($request->all(), [
            'classroom_code' => 'nullable|string|max:50',
            'device_id' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            Log::error('Viewer token validation failed', [
                'errors' => $validator->errors()->toArray(),
                'request_data' => $request->all(),
                'ip' => $request->ip()
            ]);

            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }
        */

        $classroomCode = $request->input('classroom_code');
        $deviceId = $request->input('device_id') ?? 'unknown_device_' . Str::random(8);

        // Find classroom by code if provided, otherwise default to the most recent active classroom
        $classroomId = null;

        if ($classroomCode) {
            $classroom = Classroom::where('code', $classroomCode)
                ->where('is_active', true)
                ->first();
        } else {
            // Auto-connect to the first active classroom if no code provided
            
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
                $classroomCode = $classroom->code;
            }
        }

        if ($classroom) {
            $classroomId = $classroom->id;
        } else {
            // If absolutely no classroom exists, we can't do much, but we won't block the token issuance
            // The viewer might show "No Classrooms" state
        }

        // Generate secure token
        $plainToken = Str::random(64);
        $hashedToken = Hash::make($plainToken);

        // Create token record
        $token = ViewerToken::create([
            'token' => $hashedToken,
            'classroom_id' => $classroomId,
            'classroom_code' => $classroomCode,
            'device_id' => $deviceId,
            'is_active' => true,
            'expires_at' => null, // No expiry by default
        ]);

        // Log token issuance (without plain token)
        Log::info('Viewer token issued', [
            'token_id' => $token->id,
            'classroom_code' => $classroomCode,
            'device_id' => $deviceId,
        ]);

        // Return plain token ONLY ONCE (never log it)
        return response()->json([
            'token' => $plainToken,
            'expires_at' => null,
        ], 201);
    }

    /**
     * Revoke a token (deactivate)
     * PATCH /api/viewer/tokens/{id}/deactivate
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

        Log::info('Viewer token deactivated', [
            'token_id' => $token->id,
        ]);

        return response()->json([
            'message' => 'Token deactivated successfully',
        ]);
    }
}
