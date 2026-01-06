<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Viewer Allowed IPs
    |--------------------------------------------------------------------------
    |
    | Additional IP ranges allowed to access viewer endpoints.
    | Private IPs (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) are always allowed.
    | You can add specific ranges here, e.g.:
    | 'allowed_ips' => ['192.168.1.0/24', '10.0.0.0/8'],
    |
    */

    'allowed_ips' => env('VIEWER_ALLOWED_IPS', '') 
        ? explode(',', env('VIEWER_ALLOWED_IPS')) 
        : [],
];

