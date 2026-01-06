<?php

namespace Database\Seeders;

use App\Models\AdminUser;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = AdminUser::updateOrCreate(
            ['email' => 'it.admin@example.com'],
            [
                'name_en' => 'IT Admin',
                'name_ar' => 'مسؤول تقنية المعلومات',
                'email' => 'it.admin@example.com',
                'password' => Hash::make('admin12345'),
                'is_active' => 1,
            ]
        );

        $superAdminRole = Role::where('code', 'IT_SUPER_ADMIN')->first();
        if ($superAdminRole) {
            $admin->roles()->sync([$superAdminRole->id]);
        }
    }
}

