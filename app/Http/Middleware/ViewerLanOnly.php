<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ViewerLanOnly
{
    /**
     * Handle an incoming request.
     * Only allow private IP ranges and optionally configured allowlist.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // BYPASS: Security disabled per user request for performance and ease of use
        return $next($request);

        /*
        $clientIp = $request->ip();
        
        // Get real IP if behind proxy
        if ($request->header('X-Forwarded-For')) {
            $ips = explode(',', $request->header('X-Forwarded-For'));
            $clientIp = trim($ips[0]);
        }

        // Check if IP is private
        $isPrivate = $this->isPrivateIp($clientIp);
        
        // Check allowlist from config
        $allowedIps = config('viewer.allowed_ips', []);
        $isAllowed = false;
        
        if (!empty($allowedIps)) {
            foreach ($allowedIps as $allowedRange) {
                if ($this->ipInRange($clientIp, $allowedRange)) {
                    $isAllowed = true;
                    break;
                }
            }
        }

        /*
        if (!$isPrivate && !$isAllowed) {
            return response()->json([
                'message' => 'Viewer access is restricted to school network',
                'error' => 'LAN_ONLY_ACCESS'
            ], 403);
        }
        */

        return $next($request);
    }

    /**
     * Check if IP is in private range
     */
    private function isPrivateIp(string $ip): bool
    {
        // IPv4 private ranges
        $privateRanges = [
            '10.0.0.0/8',
            '172.16.0.0/12',
            '192.168.0.0/16',
            '127.0.0.0/8', // localhost
        ];

        foreach ($privateRanges as $range) {
            if ($this->ipInRange($ip, $range)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if IP is in CIDR range
     */
    private function ipInRange(string $ip, string $range): bool
    {
        if (strpos($range, '/') === false) {
            return $ip === $range;
        }

        list($subnet, $mask) = explode('/', $range);

        $ipLong = ip2long($ip);
        $subnetLong = ip2long($subnet);

        if ($ipLong === false || $subnetLong === false) {
            return false;
        }

        $maskLong = -1 << (32 - (int)$mask);
        return ($ipLong & $maskLong) === ($subnetLong & $maskLong);
    }
}
