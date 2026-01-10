<?php

namespace Database\Seeders;

use App\Models\Subject;
use Illuminate\Database\Seeder;

class SubjectSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $subjects = [
            ['code' => 'math', 'name_en' => 'Mathematics', 'name_ar' => 'الرياضيات'],
            ['code' => 'science', 'name_en' => 'Science', 'name_ar' => 'العلوم'],
            ['code' => 'arabic', 'name_en' => 'Arabic', 'name_ar' => 'اللغة العربية'],
            ['code' => 'english', 'name_en' => 'English', 'name_ar' => 'اللغة الإنجليزية'],
            ['code' => 'islamic', 'name_en' => 'Islamic Studies', 'name_ar' => 'التربية الإسلامية'],
            ['code' => 'social', 'name_en' => 'Social Studies', 'name_ar' => 'الدراسات الاجتماعية'],
            ['code' => 'art', 'name_en' => 'Art', 'name_ar' => 'التربية الفنية'],
            ['code' => 'pe', 'name_en' => 'Physical Education', 'name_ar' => 'التربية البدنية'],
            ['code' => 'itc', 'name_en' => 'Information Technology', 'name_ar' => 'تقنية المعلومات'],
        ];

        foreach ($subjects as $subject) {
            Subject::firstOrCreate(['code' => $subject['code']], $subject);
        }
    }
}
