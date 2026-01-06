<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required',
        ]);

        $teacher = Teacher::where('username', $request->username)->first();

        if (!$teacher || !Hash::check($request->password, $teacher->password)) {
            throw ValidationException::withMessages([
                'username' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $teacher->createToken('auth-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'teacher' => [
                'id' => $teacher->id,
                'name_en' => $teacher->name_en,
                'name_ar' => $teacher->name_ar,
                'username' => $teacher->username,
                'email' => $teacher->email,
                'avatar' => $teacher->avatar ? \Illuminate\Support\Facades\Storage::url($teacher->avatar) : null,
            ],
        ]);
    }
}
