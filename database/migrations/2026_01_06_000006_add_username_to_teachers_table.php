<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1) Add column if not exists (nullable to avoid default '')
        if (!Schema::hasColumn('teachers', 'username')) {
            Schema::table('teachers', function (Blueprint $table) {
                $table->string('username')->nullable()->after('name_ar');
            });
        }

        // 2) Populate unique usernames for existing records
        $teachers = DB::table('teachers')->select('id', 'email', 'username')->get();
        $used = [];
        foreach ($teachers as $t) {
            $base = null;
            if (!empty($t->username)) {
                $base = strtolower(trim($t->username));
            } elseif (!empty($t->email)) {
                $localPart = explode('@', $t->email)[0] ?? '';
                $base = strtolower(preg_replace('/[^a-z0-9_\\.\\-]/i', '', $localPart));
                if ($base === '') {
                    $base = 'teacher_' . $t->id;
                }
            } else {
                $base = 'teacher_' . $t->id;
            }

            $candidate = $base;
            $suffix = 2;
            while (in_array($candidate, $used, true)) {
                $candidate = $base . '_' . $suffix;
                $suffix++;
            }
            $used[] = $candidate;

            DB::table('teachers')->where('id', $t->id)->update(['username' => $candidate]);
        }

        // 3) Add unique index if not exists
        $hasIndex = collect(DB::select("SHOW INDEX FROM teachers WHERE Key_name = 'teachers_username_unique'"))->isNotEmpty();
        if (!$hasIndex) {
            Schema::table('teachers', function (Blueprint $table) {
                $table->unique('username', 'teachers_username_unique');
            });
        }
    }

    public function down(): void
    {
        // Drop index if exists, then column
        $hasIndex = collect(DB::select("SHOW INDEX FROM teachers WHERE Key_name = 'teachers_username_unique'"))->isNotEmpty();
        Schema::table('teachers', function (Blueprint $table) use ($hasIndex) {
            if ($hasIndex) {
                $table->dropUnique('teachers_username_unique');
            }
            if (Schema::hasColumn('teachers', 'username')) {
                $table->dropColumn('username');
            }
        });
    }
};
