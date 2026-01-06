<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'Teachers Uploader API - Phase 1',
        'version' => '1.0.0',
    ]);
});

