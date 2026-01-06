<?php

namespace Database\Seeders;

use App\Models\Teacher;
use App\Models\Grade;
use App\Models\Subject;
use App\Models\TeacherSubjectGrade;
use Illuminate\Database\Seeder;

class TeacherSubjectGradeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get teachers
        $ahmed = Teacher::where('email', 'ahmed@example.com')->first();
        $fatima = Teacher::where('email', 'fatima@example.com')->first();
        $mohammed = Teacher::where('email', 'mohammed@example.com')->first();
        $sara = Teacher::where('email', 'sara@example.com')->first();
        $omar = Teacher::where('email', 'omar@example.com')->first();

        // Get grades
        $g1 = Grade::where('code', 'G1')->first();
        $g2 = Grade::where('code', 'G2')->first();
        $g3 = Grade::where('code', 'G3')->first();
        $g4 = Grade::where('code', 'G4')->first();

        // Get subjects
        $math = Subject::where('code', 'math')->first();
        $science = Subject::where('code', 'science')->first();
        $arabic = Subject::where('code', 'arabic')->first();
        $english = Subject::where('code', 'english')->first();
        $islamic = Subject::where('code', 'islamic')->first();

        // Ahmed - Math teacher for G1, G2
        if ($ahmed && $g1 && $math) {
            TeacherSubjectGrade::create([
                'teacher_id' => $ahmed->id,
                'grade_id' => $g1->id,
                'subject_id' => $math->id,
            ]);
        }
        if ($ahmed && $g2 && $math) {
            TeacherSubjectGrade::create([
                'teacher_id' => $ahmed->id,
                'grade_id' => $g2->id,
                'subject_id' => $math->id,
            ]);
        }

        // Fatima - Science teacher for G1, G2, G3
        if ($fatima && $g1 && $science) {
            TeacherSubjectGrade::create([
                'teacher_id' => $fatima->id,
                'grade_id' => $g1->id,
                'subject_id' => $science->id,
            ]);
        }
        if ($fatima && $g2 && $science) {
            TeacherSubjectGrade::create([
                'teacher_id' => $fatima->id,
                'grade_id' => $g2->id,
                'subject_id' => $science->id,
            ]);
        }
        if ($fatima && $g3 && $science) {
            TeacherSubjectGrade::create([
                'teacher_id' => $fatima->id,
                'grade_id' => $g3->id,
                'subject_id' => $science->id,
            ]);
        }

        // Mohammed - Arabic teacher for G1, G2, G3, G4
        if ($mohammed && $g1 && $arabic) {
            TeacherSubjectGrade::create([
                'teacher_id' => $mohammed->id,
                'grade_id' => $g1->id,
                'subject_id' => $arabic->id,
            ]);
        }
        if ($mohammed && $g2 && $arabic) {
            TeacherSubjectGrade::create([
                'teacher_id' => $mohammed->id,
                'grade_id' => $g2->id,
                'subject_id' => $arabic->id,
            ]);
        }
        if ($mohammed && $g3 && $arabic) {
            TeacherSubjectGrade::create([
                'teacher_id' => $mohammed->id,
                'grade_id' => $g3->id,
                'subject_id' => $arabic->id,
            ]);
        }
        if ($mohammed && $g4 && $arabic) {
            TeacherSubjectGrade::create([
                'teacher_id' => $mohammed->id,
                'grade_id' => $g4->id,
                'subject_id' => $arabic->id,
            ]);
        }

        // Sara - English teacher for G2, G3
        if ($sara && $g2 && $english) {
            TeacherSubjectGrade::create([
                'teacher_id' => $sara->id,
                'grade_id' => $g2->id,
                'subject_id' => $english->id,
            ]);
        }
        if ($sara && $g3 && $english) {
            TeacherSubjectGrade::create([
                'teacher_id' => $sara->id,
                'grade_id' => $g3->id,
                'subject_id' => $english->id,
            ]);
        }

        // Omar - Islamic Studies teacher for G1, G2, G3
        if ($omar && $g1 && $islamic) {
            TeacherSubjectGrade::create([
                'teacher_id' => $omar->id,
                'grade_id' => $g1->id,
                'subject_id' => $islamic->id,
            ]);
        }
        if ($omar && $g2 && $islamic) {
            TeacherSubjectGrade::create([
                'teacher_id' => $omar->id,
                'grade_id' => $g2->id,
                'subject_id' => $islamic->id,
            ]);
        }
        if ($omar && $g3 && $islamic) {
            TeacherSubjectGrade::create([
                'teacher_id' => $omar->id,
                'grade_id' => $g3->id,
                'subject_id' => $islamic->id,
            ]);
        }
    }
}

