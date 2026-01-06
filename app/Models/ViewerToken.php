<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;

class ViewerToken extends Model
{
    use HasFactory;

    protected $fillable = [
        'token',
        'classroom_id',
        'classroom_code',
        'device_id',
        'is_active',
        'expires_at',
        'last_used_at',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'expires_at' => 'datetime',
        'last_used_at' => 'datetime',
    ];

    protected $hidden = [
        'token', // Never expose hashed token
    ];

    /**
     * Get the classroom this token belongs to
     */
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    /**
     * Check if token is valid (active and not expired)
     */
    public function isValid(): bool
    {
        if (!$this->is_active) {
            return false;
        }

        if ($this->isExpired()) {
            return false;
        }

        return true;
    }

    /**
     * Check if token is expired
     */
    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    /**
     * Scope to get only active tokens
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')
                  ->orWhere('expires_at', '>', now());
            });
    }

    /**
     * Update last used timestamp
     */
    public function markAsUsed(): void
    {
        $this->update(['last_used_at' => now()]);
    }

    /**
     * Generate a new token for classroom or device
     */
    public static function generateToken(?string $classroomCode = null, ?string $deviceId = null, ?int $classroomId = null, ?\DateTime $expiresAt = null): self
    {
        $plainToken = Str::random(64);
        $hashedToken = Hash::make($plainToken);

        $token = new self([
            'token' => $hashedToken,
            'classroom_id' => $classroomId,
            'classroom_code' => $classroomCode,
            'device_id' => $deviceId,
            'is_active' => true,
            'expires_at' => $expiresAt,
        ]);
        
        $token->save();

        // Store plain token temporarily for return (not saved to DB)
        $token->plain_token = $plainToken;

        return $token;
    }

    /**
     * Verify a plain token against stored hash and update last_used_at
     */
    public static function verifyToken(string $plainToken): ?self
    {
        $tokens = self::active()->get();

        foreach ($tokens as $token) {
            if (Hash::check($plainToken, $token->token)) {
                $token->markAsUsed();
                return $token;
            }
        }

        return null;
    }
}

