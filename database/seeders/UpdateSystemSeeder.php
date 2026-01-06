<?php

namespace Database\Seeders;

use App\Models\File;
use App\Models\Grade;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubjectGrade;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

class UpdateSystemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Add ITC subject if not exists
        $itcSubject = Subject::firstOrCreate(
            ['code' => 'itc'],
            [
                'name_en' => 'ITC',
                'name_ar' => 'ITC', // or 'تقنية معلومات'
            ]
        );
        $this->command->info('ITC Subject ensured.');

        // 1.1 Add other requested subjects
        $otherSubjects = [
            ['code' => 'biology', 'name_en' => 'Biology', 'name_ar' => 'أحياء'],
            ['code' => 'physics', 'name_en' => 'Physics', 'name_ar' => 'فيزياء'],
            ['code' => 'chemistry', 'name_en' => 'Chemistry', 'name_ar' => 'كيمياء'],
            ['code' => 'kindergarten', 'name_en' => 'Kindergarten', 'name_ar' => 'رياض أطفال'],
        ];

        foreach ($otherSubjects as $sub) {
            Subject::firstOrCreate(['code' => $sub['code']], $sub);
        }
        $this->command->info('Biology, Physics, Chemistry, Kindergarten subjects ensured.');

        // 2. Clear existing data
        Schema::disableForeignKeyConstraints();

        File::truncate();
        $this->command->info('Files table truncated.');

        TeacherSubjectGrade::truncate();
        $this->command->info('Teacher assignments truncated.');

        Teacher::truncate();
        $this->command->info('Teachers table truncated.');

        // Clear grades to ensure we only have the requested ones (or just ensure they exist)
        // Since we are setting up a specific configuration, let's truncate grades too to be clean if that's the intent.
        // But user said "Add", not "Replace". However, previous context was "Delete ... and Add".
        // To be safe and since I know the table is currently empty (because I migrated fresh), I will just create them.
        // But if I run this seeder again, I should probably avoid duplicates.
        // Grade::truncate(); 

        Schema::enableForeignKeyConstraints();

        // 3. Add Grades (7-12)
        $grades = [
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
        $this->command->info('Grades 7-12 ensured.');

        // 4. Add new teachers
        $teachersData = [
            ['name' => 'Abdullah Hamdan Zaal Aldhissat', 'username' => 'Abdullah'],
            ['name' => 'Boshra Mohamed Almaghribi', 'username' => 'Boshra'],
            ['name' => 'Rawaa M Adel Zeno Mohmalat', 'username' => 'Rawaa'],
            ['name' => 'Yousef Walid ALHenbazli', 'username' => 'Yousef'],
            ['name' => 'Ayman N.S Al Massri', 'username' => 'Ayman'],
            ['name' => 'MOHD AMJAD FAYYAD HASSAN HUSSEIN', 'username' => 'Mohd'],
            ['name' => 'SHIMAA HASSAN YOUSEF SOLIMAN', 'username' => 'Shimaa'],
            ['name' => 'Shatha Esmaiel Hamed', 'username' => 'Shatha'],
            ['name' => 'Abeer Mahmoud Jamoul', 'username' => 'A.jamoul'],
            ['name' => 'WALA YOUNIS MOHAMMAD AL DHEISAT', 'username' => 'Wala'],
            ['name' => 'SARA GAMAL MOHAMED ABDOU ELEZABI', 'username' => 'Sara'],
            ['name' => 'AYA MAGDY ABDALLAH MABROUK ZAKZOUK', 'username' => 'Aya'],
            ['name' => 'RANA SALEEM MOUSA ABUOBEAD', 'username' => 'Rana'],
            ['name' => 'Nuha Mohamad Zidan', 'username' => 'Nuha'],
            ['name' => 'Abdulghani Mohammad Alsaadi', 'username' => 'Abdulghani'],
            ['name' => 'KOTB MAHMOUD KOTB HAMMAD', 'username' => 'Kotb'],
            ['name' => 'IMAN MOHAMED HASSANEIN MOHAMED', 'username' => 'Iman'],
            ['name' => 'Mary Roushdy Fakhry Wahib', 'username' => 'Mary'],
            ['name' => 'Ahmed Abdelhamid Fathi Kazamel', 'username' => 'Ahmed'],
            ['name' => 'Mohamed Elbanby', 'username' => 'Mohamed'],
            ['name' => 'Randa Ahmed Badawy Hadad', 'username' => 'Randa'],
            ['name' => 'ZEINAB MORSY MORSY MOHAMED ELABD', 'username' => 'Zeinab'],
            ['name' => 'Farah Abdulabaset Alsaleh', 'username' => 'Farah'],
            ['name' => 'MAGED MORSY ABDELMAGED ABDELMAGED', 'username' => 'Maged'],
            ['name' => 'Abdalla Eldegwe', 'username' => 'Abdalla'],
            ['name' => 'HELALA MUSALLEM QANZOUL HAMROUR ALAMERI', 'username' => 'Helala'],
            ['name' => 'Hana Baqer Mehede ALKabani', 'username' => 'Hana'],
            ['name' => 'Housam Yousef Bagboug', 'username' => 'Housam'],
            ['name' => 'Rasha Ibrahim El Sayed Farahat', 'username' => 'Rasha'],
            ['name' => 'Shimaa Metwally Attia Mohamed Hegazy', 'username' => 'S.Metwally'],
            ['name' => 'GHASSAN ABDUL KADER ZWIEN', 'username' => 'Ghassan'],
            ['name' => 'AHMED MOHAMED AHMED ELNABAWI', 'username' => 'A.Ahmed'],
            ['name' => 'Ahmed Samir Aly Mashaly', 'username' => 'A.Samir'],
            ['name' => 'HAGAR LOTFY HASSAN MOHAMED', 'username' => 'Hagar'],
            ['name' => 'Nermin Elsaid Mohamed Moustafa', 'username' => 'Nermin'],
            ['name' => 'Mohamed Abdel Aziz Ragab Abdalla', 'username' => 'M.ragab'],
            ['name' => 'Alma Buca Tinaan', 'username' => 'Alma'],
            ['name' => 'Abeer Fouad Al Shike Hood', 'username' => 'Abeer.Fouad'],
            ['name' => 'Doaa Mohamed Aefaat Ahmed Ismaeil', 'username' => 'Doaa'],
            ['name' => 'Mohamed Alaa Amin Mohamed', 'username' => 'Mohamed.Alaa'],
            ['name' => 'RABAB MOHAMED SAMY ABDELWAHAB EDRIS', 'username' => 'Rabab'],
            ['name' => 'EMAN GAMAL MAHMOUD HEGAZI', 'username' => 'Eman'],
            ['name' => 'MIRNA MOHAMED ALI MAHMOUD ABOUZEID', 'username' => 'Mirna'],
            ['name' => 'Fadia Mohamad Yaseein Atli', 'username' => 'Fadia'],
            ['name' => 'Osama Ahmed Ahmed Elabd', 'username' => 'Osama'],
            ['name' => 'NANSY ZOHIR ALOMARI', 'username' => 'Nansy'],
            ['name' => 'Wissaf Kaser Saker', 'username' => 'Wissaf'],
            ['name' => 'NAGAT ABDEL HAMID MOHAMMED OSMAN', 'username' => 'Nagat'],
            ['name' => 'BELAL ABDELBASET ABDELMAGID ELHABSHY', 'username' => 'Belal'],
            ['name' => 'Sabah Mohamed Abouelfetoh Megahed Darwish', 'username' => 'Sabah'],
            ['name' => 'Ibrahim Moustafa Ibrahim Mohamed Fouda', 'username' => 'Ibrahim'],
            ['name' => 'ALI YAHYA MOHAMMED AISHAN', 'username' => 'Ali'],
            ['name' => 'Wadie Wasef Ibrahim Moustafa Wasef', 'username' => 'Wadie'],
            ['name' => 'Nazih Salman Houdaifa', 'username' => 'Nazih'],
        ];

        $password = Hash::make('123456');

        foreach ($teachersData as $data) {
            Teacher::create([
                'name_en' => $data['name'],
                'name_ar' => $data['name'], // Using same name for Arabic as fallback
                'username' => $data['username'],
                'email' => strtolower($data['username']) . '@school.com',
                'password' => $password,
            ]);
        }

        $this->command->info('Added ' . count($teachersData) . ' teachers.');

        // 5. Assign Math Teachers to All Grades
        $mathSubject = Subject::firstOrCreate(
            ['code' => 'math'],
            [
                'name_en' => 'Mathematics',
                'name_ar' => 'الرياضيات',
            ]
        );

        $mathTeacherUsernames = [
            'Abdullah',
            'Boshra',
            'Rawaa',
            'Yousef',
            'Ayman',
            'Mohd',
            'Shimaa',
        ];

        $allGrades = Grade::all();

        foreach ($mathTeacherUsernames as $username) {
            $teacher = Teacher::where('username', $username)->first();
            if ($teacher) {
                foreach ($allGrades as $grade) {
                    // Check if assignment exists to avoid duplicates if run multiple times
                    // Although we truncated the pivot table, so it's safe.
                    TeacherSubjectGrade::create([
                        'teacher_id' => $teacher->id,
                        'subject_id' => $mathSubject->id,
                        'grade_id' => $grade->id,
                    ]);
                }
            } else {
                $this->command->warn("Teacher not found: $username");
            }
        }
        $this->command->info('Assigned Math teachers to all grades.');

        // 6. Assign English Teachers to All Grades
        $englishSubject = Subject::firstOrCreate(
            ['code' => 'english'],
            [
                'name_en' => 'English',
                'name_ar' => 'اللغة الإنجليزية',
            ]
        );

        $englishTeacherUsernames = [
            'M.ragab',
            'Alma',
            'Abeer.Fouad',
            'Doaa',
            'Mohamed.Alaa',
            'Rabab',
            'Eman',
            'Mirna',
        ];

        foreach ($englishTeacherUsernames as $username) {
            $teacher = Teacher::where('username', $username)->first();
            if ($teacher) {
                foreach ($allGrades as $grade) {
                    TeacherSubjectGrade::create([
                        'teacher_id' => $teacher->id,
                        'subject_id' => $englishSubject->id,
                        'grade_id' => $grade->id,
                    ]);
                }
            } else {
                $this->command->warn("Teacher not found: $username");
            }
        }
        $this->command->info('Assigned English teachers to all grades.');
    }
}
