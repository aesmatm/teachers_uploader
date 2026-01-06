<?php

return [
    'defaults' => [
        'guard' => 'web',
        'passwords' => 'teachers',
    ],

    'guards' => [
        'web' => [
            'driver' => 'session',
            'provider' => 'teachers',
        ],
        'sanctum' => [
            'driver' => 'sanctum',
            'provider' => 'teachers',
        ],
        'admin' => [
            'driver' => 'sanctum',
            'provider' => 'admin_users',
        ],
    ],

    'providers' => [
        'teachers' => [
            'driver' => 'eloquent',
            'model' => App\Models\Teacher::class,
        ],
        'admin_users' => [
            'driver' => 'eloquent',
            'model' => App\Models\AdminUser::class,
        ],
    ],

    'passwords' => [
        'teachers' => [
            'provider' => 'teachers',
            'table' => 'password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],
    ],

    'password_timeout' => 10800,
];

