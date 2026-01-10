<?php

namespace Database\Seeders;

use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Database\Seeder;

class UpdateSystemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Add ITC Subject
        $subject = Subject::firstOrCreate(
            ['code' => 'itc'],
            [
                'name_en' => 'ITC',
                'name_ar' => 'تقنية المعلومات',
            ]
        );

        $this->command->info('ITC Subject created/updated.');

        // 2. Update Teachers (Placeholder)
        // Example: Assign ITC subject to all teachers or specific teachers
        // $teachers = Teacher::all();
        // foreach ($teachers as $teacher) {
        //     // Update logic here
        // }

        $this->command->info('Teachers update skipped (no specific instructions).');
    }
}
