<?php

namespace Database\Seeders;

use App\Models\Grade;
use Illuminate\Database\Seeder;

class GradeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $grades = [
            ['code' => 'KG1', 'name_en' => 'Kindergarten 1', 'name_ar' => 'روضة أولى'],
            ['code' => 'KG2', 'name_en' => 'Kindergarten 2', 'name_ar' => 'روضة ثانية'],
            ['code' => 'G1', 'name_en' => 'Grade 1', 'name_ar' => 'الصف الأول'],
            ['code' => 'G2', 'name_en' => 'Grade 2', 'name_ar' => 'الصف الثاني'],
            ['code' => 'G3', 'name_en' => 'Grade 3', 'name_ar' => 'الصف الثالث'],
            ['code' => 'G4', 'name_en' => 'Grade 4', 'name_ar' => 'الصف الرابع'],
            ['code' => 'G5', 'name_en' => 'Grade 5', 'name_ar' => 'الصف الخامس'],
            ['code' => 'G6', 'name_en' => 'Grade 6', 'name_ar' => 'الصف السادس'],
            ['code' => 'G7', 'name_en' => 'Grade 7', 'name_ar' => 'الصف السابع'],
            ['code' => 'G8', 'name_en' => 'Grade 8', 'name_ar' => 'الصف الثامن'],
            ['code' => 'G9', 'name_en' => 'Grade 9', 'name_ar' => 'الصف التاسع'],
            ['code' => 'G10', 'name_en' => 'Grade 10', 'name_ar' => 'الصف العاشر'],
            ['code' => 'G11', 'name_en' => 'Grade 11', 'name_ar' => 'الصف الحادي عشر'],
            ['code' => 'G12', 'name_en' => 'Grade 12', 'name_ar' => 'الصف الثاني عشر'],
        ];

        foreach ($grades as $grade) {
            Grade::firstOrCreate(['code' => $grade['code']], $grade);
        }
    }
}
