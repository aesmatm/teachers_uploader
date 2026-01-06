<?php

namespace Database\Seeders;

use App\Models\Teacher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TeacherSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $teachers = [
            [
                'name_en' => 'Ahmed Ali',
                'name_ar' => 'أحمد علي',
                'email' => 'ahmed@example.com',
                'password' => Hash::make('password123'),
            ],
            [
                'name_en' => 'Fatima Hassan',
                'name_ar' => 'فاطمة حسن',
                'email' => 'fatima@example.com',
                'password' => Hash::make('password123'),
            ],
            [
                'name_en' => 'Mohammed Ibrahim',
                'name_ar' => 'محمد إبراهيم',
                'email' => 'mohammed@example.com',
                'password' => Hash::make('password123'),
            ],
            [
                'name_en' => 'Sara Ahmed',
                'name_ar' => 'سارة أحمد',
                'email' => 'sara@example.com',
                'password' => Hash::make('password123'),
            ],
            [
                'name_en' => 'Omar Khalid',
                'name_ar' => 'عمر خالد',
                'email' => 'omar@example.com',
                'password' => Hash::make('password123'),
            ],
        ];

        foreach ($teachers as $teacher) {
            Teacher::create($teacher);
        }
    }
}

