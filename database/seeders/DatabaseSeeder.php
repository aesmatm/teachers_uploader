<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            GradeSeeder::class,
            SubjectSeeder::class,
            AdminSeeder::class,
            TeacherSeeder::class,
            TeacherSubjectGradeSeeder::class,
            // Admin System Seeders
            RolesSeeder::class,
            PermissionsSeeder::class,
            RolePermissionsSeeder::class,
            AdminUserSeeder::class,
        ]);
    }
}

