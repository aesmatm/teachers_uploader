<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function updateAvatar(Request $request): JsonResponse
    {
        $request->validate([
            'avatar' => 'required|image|mimes:jpeg,jpg,png|max:2048', // 2MB max
        ]);

        $teacher = $request->user();

        // Delete old avatar if exists
        if ($teacher->avatar && Storage::disk('public')->exists($teacher->avatar)) {
            Storage::disk('public')->delete($teacher->avatar);
        }

        // Store new avatar
        $avatarPath = $request->file('avatar')->store('avatars', 'public');

        // Update teacher avatar
        $teacher->avatar = $avatarPath;
        $teacher->save();

        return response()->json([
            'message' => 'Avatar updated successfully',
            'avatar' => Storage::url($avatarPath),
            'teacher' => [
                'id' => $teacher->id,
                'name_en' => $teacher->name_en,
                'name_ar' => $teacher->name_ar,
                'email' => $teacher->email,
                'avatar' => Storage::url($avatarPath),
            ],
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => 'required',
            'new_password' => 'required|min:6|confirmed',
        ]);

        $teacher = $request->user();

        // Verify current password
        if (!Hash::check($request->current_password, $teacher->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Current password is incorrect.'],
            ]);
        }

        // Update password
        $teacher->password = Hash::make($request->new_password);
        $teacher->save();

        return response()->json([
            'message' => 'Password updated successfully',
        ]);
    }
}













