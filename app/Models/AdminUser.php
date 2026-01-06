<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class AdminUser extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name_en',
        'name_ar',
        'email',
        'password',
        'is_active',
        'last_login_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'last_login_at' => 'datetime',
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'admin_user_roles')
            ->withTimestamps();
    }

    public function permissions(): \Illuminate\Support\Collection
    {
        return $this->roles()
            ->with('permissions')
            ->get()
            ->pluck('permissions')
            ->flatten()
            ->unique('id')
            ->values();
    }
    
    public function getPermissionsList(): array
    {
        return $this->permissions()->pluck('code')->toArray();
    }

    public function hasRoleCode(string $code): bool
    {
        return $this->roles()->where('code', $code)->exists();
    }

    public function hasPermission(string $code): bool
    {
        // Super admin bypass
        if ($this->hasRoleCode('IT_SUPER_ADMIN')) {
            return true;
        }

        return $this->roles()
            ->whereHas('permissions', function ($query) use ($code) {
                $query->where('code', $code);
            })
            ->exists();
    }

    public function adminUserRoles(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(AdminUserRole::class);
    }
}

