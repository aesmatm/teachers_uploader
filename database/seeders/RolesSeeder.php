<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RolesSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'code' => 'IT_SUPER_ADMIN',
                'name_en' => 'IT Super Admin',
                'name_ar' => 'مسؤول تقنية المعلومات',
                'description_en' => 'Full system control and administration',
                'description_ar' => 'التحكم الكامل في النظام والإدارة',
                'is_system' => 1,
                'is_active' => 1,
            ],
            [
                'code' => 'SCHOOL_MANAGER',
                'name_en' => 'School Manager',
                'name_ar' => 'مدير المدرسة',
                'description_en' => 'School management with limited permissions',
                'description_ar' => 'إدارة المدرسة بصلاحيات محدودة',
                'is_system' => 1,
                'is_active' => 1,
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(
                ['code' => $role['code']],
                $role
            );
        }
    }
}

