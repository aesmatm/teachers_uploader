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
            RolesSeeder::class,
            PermissionsSeeder::class,
            RolePermissionsSeeder::class,
            AdminUserSeeder::class,
        ]);

        $optionalSeeders = [
            'Database\\Seeders\\TeacherSeeder',
            'Database\\Seeders\\TeacherSubjectGradeSeeder',
        ];

        foreach ($optionalSeeders as $seederClass) {
            if (class_exists($seederClass)) {
                $this->call($seederClass);
            }
        }
    }
}
