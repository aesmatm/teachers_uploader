<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $superAdminRole = Role::where('code', 'IT_SUPER_ADMIN')->first();
        
        if ($superAdminRole) {
            // Assign ALL permissions to IT_SUPER_ADMIN
            $allPermissions = Permission::where('is_active', 1)->get();
            $superAdminRole->permissions()->sync($allPermissions->pluck('id'));
        }
    }
}

