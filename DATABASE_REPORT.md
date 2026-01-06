# تقرير قاعدة البيانات - Teachers Uploader System
## Database Schema & Relationships Report

**اسم قاعدة البيانات:** `teachers_uploader`  
**نوع قاعدة البيانات:** MySQL 8.0  
**التاريخ:** ديسمبر 2024  
**الحالة:** ✅ مكتمل ومُختبر

---

## 📋 جدول المحتويات

1. [نظرة عامة](#نظرة-عامة)
2. [الجداول الرئيسية](#الجداول-الرئيسية)
3. [تفاصيل الجداول](#تفاصيل-الجداول)
4. [العلاقات بين الجداول](#العلاقات-بين-الجداول)
5. [Foreign Keys & Constraints](#foreign-keys--constraints)
6. [مخطط العلاقات](#مخطط-العلاقات)
7. [أمثلة على البيانات](#أمثلة-على-البيانات)
8. [الاستعلامات الشائعة](#الاستعلامات-الشائعة)

---

## نظرة عامة

قاعدة البيانات تحتوي على **14 جدول** مقسمة إلى:

### جداول النظام (Laravel Default):
1. `users` - مستخدمي النظام (Laravel default)
2. `password_reset_tokens` - رموز إعادة تعيين كلمة المرور
3. `sessions` - جلسات المستخدمين
4. `cache` / `cache_locks` - التخزين المؤقت
5. `jobs` / `job_batches` / `failed_jobs` - قوائم الانتظار
6. `personal_access_tokens` - رموز المصادقة (Sanctum)

### جداول التطبيق (Application Tables):
7. `grades` - الصفوف الدراسية
8. `subjects` - المواد الدراسية
9. `teachers` - المعلمين
10. `teacher_subject_grade` - العلاقة بين المعلم والمواد والصفوف
11. `files` - الملفات المرفوعة

---

## الجداول الرئيسية

### 1. جدول `grades` - الصفوف الدراسية

**الوصف:** يحتوي على جميع الصفوف الدراسية في المدرسة

**الحقول:**

| الحقل | النوع | الوصف | Constraints |
|------|------|-------|-------------|
| `id` | BIGINT UNSIGNED | المعرف الفريد | PRIMARY KEY, AUTO_INCREMENT |
| `code` | VARCHAR(255) | رمز الصف (مثل: KG1, G1) | UNIQUE, NOT NULL |
| `name_en` | VARCHAR(255) | اسم الصف بالإنجليزية | NOT NULL |
| `name_ar` | VARCHAR(255) | اسم الصف بالعربية | NOT NULL |
| `created_at` | TIMESTAMP | تاريخ الإنشاء | NULLABLE |
| `updated_at` | TIMESTAMP | تاريخ التحديث | NULLABLE |

**مثال على البيانات:**
```sql
id | code | name_en    | name_ar
---|------|------------|----------
1  | KG1  | KG1        | روضة أولى
2  | KG2  | KG2        | روضة ثانية
3  | G1   | Grade 1    | الصف الأول
4  | G2   | Grade 2    | الصف الثاني
```

**العلاقات:**
- `hasMany` → `files` (ملفات الصف)
- `belongsToMany` → `teachers` (معلمو الصف)
- `belongsToMany` → `subjects` (مواد الصف)

---

### 2. جدول `subjects` - المواد الدراسية

**الوصف:** يحتوي على جميع المواد الدراسية

**الحقول:**

| الحقل | النوع | الوصف | Constraints |
|------|------|-------|-------------|
| `id` | BIGINT UNSIGNED | المعرف الفريد | PRIMARY KEY, AUTO_INCREMENT |
| `code` | VARCHAR(255) | رمز المادة (مثل: math, science) | UNIQUE, NOT NULL |
| `name_en` | VARCHAR(255) | اسم المادة بالإنجليزية | NOT NULL |
| `name_ar` | VARCHAR(255) | اسم المادة بالعربية | NOT NULL |
| `created_at` | TIMESTAMP | تاريخ الإنشاء | NULLABLE |
| `updated_at` | TIMESTAMP | تاريخ التحديث | NULLABLE |

**مثال على البيانات:**
```sql
id | code    | name_en  | name_ar
---|---------|----------|----------
1  | math    | Math     | رياضيات
2  | science | Science  | علوم
3  | arabic  | Arabic   | عربي
4  | english | English  | إنجليزي
```

**العلاقات:**
- `hasMany` → `files` (ملفات المادة)
- `belongsToMany` → `teachers` (معلمو المادة)
- `belongsToMany` → `grades` (صفوف المادة)

---

### 3. جدول `teachers` - المعلمين

**الوصف:** يحتوي على بيانات المعلمين في النظام

**الحقول:**

| الحقل | النوع | الوصف | Constraints |
|------|------|-------|-------------|
| `id` | BIGINT UNSIGNED | المعرف الفريد | PRIMARY KEY, AUTO_INCREMENT |
| `name_en` | VARCHAR(255) | اسم المعلم بالإنجليزية | NOT NULL |
| `name_ar` | VARCHAR(255) | اسم المعلم بالعربية | NOT NULL |
| `email` | VARCHAR(255) | البريد الإلكتروني | UNIQUE, NOT NULL |
| `password` | VARCHAR(255) | كلمة المرور (مشفرة) | NOT NULL |
| `avatar` | VARCHAR(255) | مسار الصورة الشخصية | NULLABLE |
| `created_at` | TIMESTAMP | تاريخ الإنشاء | NULLABLE |
| `updated_at` | TIMESTAMP | تاريخ التحديث | NULLABLE |

**مثال على البيانات:**
```sql
id | name_en  | name_ar    | email              | password (hashed)
---|----------|-------------|--------------------|------------------
1  | Ahmed    | أحمد        | ahmed@example.com  | $2y$10$...
2  | Fatima   | فاطمة       | fatima@example.com | $2y$10$...
```

**العلاقات:**
- `hasMany` → `files` (ملفات المعلم)
- `hasMany` → `teacherSubjectGrade` (علاقات المعلم)
- `belongsToMany` → `subjects` (مواد المعلم)
- `belongsToMany` → `grades` (صفوف المعلم)

**Methods:**
- `hasAccessToGradeAndSubject(int $gradeId, int $subjectId): bool` - التحقق من صلاحيات المعلم

---

### 4. جدول `teacher_subject_grade` - العلاقة بين المعلم والمواد والصفوف

**الوصف:** جدول pivot يربط بين المعلم والمواد والصفوف (Many-to-Many-to-Many)

**الحقول:**

| الحقل | النوع | الوصف | Constraints |
|------|------|-------|-------------|
| `id` | BIGINT UNSIGNED | المعرف الفريد | PRIMARY KEY, AUTO_INCREMENT |
| `teacher_id` | BIGINT UNSIGNED | معرف المعلم | FOREIGN KEY → teachers.id |
| `subject_id` | BIGINT UNSIGNED | معرف المادة | FOREIGN KEY → subjects.id |
| `grade_id` | BIGINT UNSIGNED | معرف الصف | FOREIGN KEY → grades.id |
| `created_at` | TIMESTAMP | تاريخ الإنشاء | NULLABLE |
| `updated_at` | TIMESTAMP | تاريخ التحديث | NULLABLE |

**Constraints:**
- `UNIQUE(teacher_id, subject_id, grade_id)` - منع التكرار لنفس المجموعة
- `FOREIGN KEY teacher_id` → `teachers.id` ON DELETE CASCADE
- `FOREIGN KEY subject_id` → `subjects.id` ON DELETE CASCADE
- `FOREIGN KEY grade_id` → `grades.id` ON DELETE CASCADE

**مثال على البيانات:**
```sql
id | teacher_id | subject_id | grade_id | created_at
---|------------|------------|----------|------------
1  | 1          | 1          | 3        | 2024-01-01
2  | 1          | 2          | 3        | 2024-01-01
3  | 2          | 1          | 4        | 2024-01-01
```

**العلاقات:**
- `belongsTo` → `teacher` (المعلم)
- `belongsTo` → `subject` (المادة)
- `belongsTo` → `grade` (الصف)

**الغرض:**
- تحديد الصلاحيات: أي معلم يمكنه رفع ملفات لأي مادة في أي صف
- التحقق من الصلاحيات قبل رفع الملفات
- منع التكرار: نفس المعلم لا يمكنه أن يكون مسؤولاً عن نفس المادة في نفس الصف مرتين

---

### 5. جدول `files` - الملفات المرفوعة

**الوصف:** يحتوي على معلومات جميع الملفات المرفوعة من قبل المعلمين

**الحقول:**

| الحقل | النوع | الوصف | Constraints |
|------|------|-------|-------------|
| `id` | BIGINT UNSIGNED | المعرف الفريد | PRIMARY KEY, AUTO_INCREMENT |
| `teacher_id` | BIGINT UNSIGNED | معرف المعلم | FOREIGN KEY → teachers.id |
| `subject_id` | BIGINT UNSIGNED | معرف المادة | FOREIGN KEY → subjects.id |
| `grade_id` | BIGINT UNSIGNED | معرف الصف | FOREIGN KEY → grades.id |
| `file_type` | ENUM | نوع الملف | NOT NULL, VALUES: pdf, video, image, exam, worksheet |
| `file_name` | VARCHAR(255) | اسم الملف | NOT NULL |
| `file_path` | VARCHAR(255) | مسار الملف في التخزين | NOT NULL |
| `file_size` | BIGINT | حجم الملف بالبايت | NOT NULL |
| `created_at` | TIMESTAMP | تاريخ الإنشاء | NULLABLE |
| `updated_at` | TIMESTAMP | تاريخ التحديث | NULLABLE |

**Constraints:**
- `FOREIGN KEY teacher_id` → `teachers.id` ON DELETE CASCADE
- `FOREIGN KEY subject_id` → `subjects.id` ON DELETE CASCADE
- `FOREIGN KEY grade_id` → `grades.id` ON DELETE CASCADE

**مثال على البيانات:**
```sql
id | teacher_id | subject_id | grade_id | file_type | file_name      | file_path
---|------------|------------|----------|-----------|----------------|------------------
1  | 1          | 1          | 3        | pdf       | lesson_1.pdf   | G1/math/teacher_1/pdf/lesson_1.pdf
2  | 1          | 2          | 3        | video     | video_1.mp4    | G1/science/teacher_1/video/video_1.mp4
```

**العلاقات:**
- `belongsTo` → `teacher` (المعلم)
- `belongsTo` → `subject` (المادة)
- `belongsTo` → `grade` (الصف)

**أنواع الملفات (file_type):**
- `pdf` - ملفات PDF
- `video` - ملفات فيديو (mp4)
- `image` - صور (jpg, jpeg, png)
- `exam` - امتحانات
- `worksheet` - أوراق عمل (docx, pptx)

---

## العلاقات بين الجداول

### 1. علاقة Teacher ↔ Subject (Many-to-Many)

**الوصف:** معلم واحد يمكنه تدريس عدة مواد، ومادة واحدة يمكن تدريسها من قبل عدة معلمين

**الجدول الوسيط:** `teacher_subject_grade`

**في Model:**
```php
// Teacher Model
public function subjects(): BelongsToMany
{
    return $this->belongsToMany(Subject::class, 'teacher_subject_grade')
        ->withPivot('grade_id')
        ->withTimestamps();
}

// Subject Model
public function teachers(): BelongsToMany
{
    return $this->belongsToMany(Teacher::class, 'teacher_subject_grade')
        ->withPivot('grade_id')
        ->withTimestamps();
}
```

**مثال:**
- المعلم أحمد يدرس: Math, Science
- مادة Math تُدرس من قبل: أحمد، فاطمة

---

### 2. علاقة Teacher ↔ Grade (Many-to-Many)

**الوصف:** معلم واحد يمكنه تدريس عدة صفوف، وصف واحد يمكن تدريسه من قبل عدة معلمين

**الجدول الوسيط:** `teacher_subject_grade`

**في Model:**
```php
// Teacher Model
public function grades(): BelongsToMany
{
    return $this->belongsToMany(Grade::class, 'teacher_subject_grade')
        ->withPivot('subject_id')
        ->withTimestamps();
}

// Grade Model
public function teachers(): BelongsToMany
{
    return $this->belongsToMany(Teacher::class, 'teacher_subject_grade')
        ->withPivot('subject_id')
        ->withTimestamps();
}
```

**مثال:**
- المعلم أحمد يدرس: G1, G2
- الصف G1 يُدرس من قبل: أحمد، فاطمة

---

### 3. علاقة Subject ↔ Grade (Many-to-Many)

**الوصف:** مادة واحدة تُدرس في عدة صفوف، وصف واحد يحتوي على عدة مواد

**الجدول الوسيط:** `teacher_subject_grade`

**في Model:**
```php
// Subject Model
public function grades(): BelongsToMany
{
    return $this->belongsToMany(Grade::class, 'teacher_subject_grade')
        ->withPivot('teacher_id')
        ->withTimestamps();
}

// Grade Model
public function subjects(): BelongsToMany
{
    return $this->belongsToMany(Subject::class, 'teacher_subject_grade')
        ->withPivot('teacher_id')
        ->withTimestamps();
}
```

**مثال:**
- مادة Math تُدرس في: G1, G2, G3
- الصف G1 يحتوي على: Math, Science, Arabic

---

### 4. علاقة Teacher → File (One-to-Many)

**الوصف:** معلم واحد يمكنه رفع عدة ملفات

**في Model:**
```php
// Teacher Model
public function files(): HasMany
{
    return $this->hasMany(File::class);
}

// File Model
public function teacher(): BelongsTo
{
    return $this->belongsTo(Teacher::class);
}
```

**مثال:**
- المعلم أحمد لديه: 10 ملفات

---

### 5. علاقة Grade → File (One-to-Many)

**الوصف:** صف واحد يمكن أن يحتوي على عدة ملفات

**في Model:**
```php
// Grade Model
public function files(): HasMany
{
    return $this->hasMany(File::class);
}

// File Model
public function grade(): BelongsTo
{
    return $this->belongsTo(Grade::class);
}
```

**مثال:**
- الصف G1 يحتوي على: 25 ملف

---

### 6. علاقة Subject → File (One-to-Many)

**الوصف:** مادة واحدة يمكن أن تحتوي على عدة ملفات

**في Model:**
```php
// Subject Model
public function files(): HasMany
{
    return $this->hasMany(File::class);
}

// File Model
public function subject(): BelongsTo
{
    return $this->belongsTo(Subject::class);
}
```

**مثال:**
- مادة Math تحتوي على: 15 ملف

---

### 7. علاقة Teacher → TeacherSubjectGrade (One-to-Many)

**الوصف:** معلم واحد لديه عدة علاقات في جدول teacher_subject_grade

**في Model:**
```php
// Teacher Model
public function teacherSubjectGrade()
{
    return $this->hasMany(TeacherSubjectGrade::class);
}

// TeacherSubjectGrade Model
public function teacher(): BelongsTo
{
    return $this->belongsTo(Teacher::class);
}
```

---

## Foreign Keys & Constraints

### Foreign Keys في جدول `teacher_subject_grade`:

1. **teacher_id**
   - References: `teachers.id`
   - On Delete: CASCADE
   - On Update: CASCADE

2. **subject_id**
   - References: `subjects.id`
   - On Delete: CASCADE
   - On Update: CASCADE

3. **grade_id**
   - References: `grades.id`
   - On Delete: CASCADE
   - On Update: CASCADE

### Foreign Keys في جدول `files`:

1. **teacher_id**
   - References: `teachers.id`
   - On Delete: CASCADE
   - On Update: CASCADE

2. **subject_id**
   - References: `subjects.id`
   - On Delete: CASCADE
   - On Update: CASCADE

3. **grade_id**
   - References: `grades.id`
   - On Delete: CASCADE
   - On Update: CASCADE

### Unique Constraints:

1. **grades.code** - UNIQUE
2. **subjects.code** - UNIQUE
3. **teachers.email** - UNIQUE
4. **teacher_subject_grade(teacher_id, subject_id, grade_id)** - UNIQUE

---

## مخطط العلاقات

```
┌─────────────┐
│   grades    │
│─────────────│
│ id (PK)     │
│ code (UQ)   │◄─────────┐
│ name_en     │          │
│ name_ar     │          │
└─────────────┘          │
      │                  │
      │ hasMany          │ belongsToMany
      │                  │ (through teacher_subject_grade)
      │                  │
      ▼                  │
┌─────────────┐          │
│    files    │          │
│─────────────│          │
│ id (PK)     │          │
│ teacher_id  │──┐       │
│ subject_id  │──┼──┐    │
│ grade_id    │──┼──┼────┘
│ file_type   │  │  │
│ file_name   │  │  │
│ file_path   │  │  │
│ file_size   │  │  │
└─────────────┘  │  │
      │          │  │
      │          │  │
      │          │  │
      │          │  │
      │          │  │
┌─────────────┐  │  │    ┌─────────────┐
│  teachers   │  │  │    │  subjects   │
│─────────────│  │  │    │─────────────│
│ id (PK)     │──┘  │    │ id (PK)     │
│ name_en     │     │    │ code (UQ)   │◄──────┐
│ name_ar     │     │    │ name_en     │       │
│ email (UQ)  │     │    │ name_ar     │       │
│ password    │     │    └─────────────┘       │
│ avatar      │     │           │              │
└─────────────┘     │           │              │
      │             │           │              │
      │ hasMany     │           │ belongsToMany│
      │             │           │ (through   │
      │             │           │  teacher_  │
      │             │           │  subject_  │
      │             │           │  grade)    │
      │             │           │            │
      │             │           │            │
      ▼             │           ▼            │
┌───────────────────────────────┐            │
│  teacher_subject_grade        │            │
│───────────────────────────────│            │
│ id (PK)                       │            │
│ teacher_id (FK) ──────────────┘            │
│ subject_id (FK) ────────────────────────────┘
│ grade_id (FK) ─────────────────────────────┐
│ UNIQUE(teacher_id, subject_id, grade_id)   │
└─────────────────────────────────────────────┘
```

---

## أمثلة على البيانات

### مثال 1: معلم يدرس مادة في صف معين

**البيانات:**
- المعلم: أحمد (id: 1)
- المادة: Math (id: 1)
- الصف: G1 (id: 3)

**في جدول teacher_subject_grade:**
```sql
INSERT INTO teacher_subject_grade (teacher_id, subject_id, grade_id)
VALUES (1, 1, 3);
```

**النتيجة:** المعلم أحمد يمكنه رفع ملفات لمادة Math في الصف G1

---

### مثال 2: معلم يرفع ملف

**البيانات:**
- المعلم: أحمد (id: 1)
- المادة: Math (id: 1)
- الصف: G1 (id: 3)
- الملف: lesson_1.pdf

**في جدول files:**
```sql
INSERT INTO files (teacher_id, subject_id, grade_id, file_type, file_name, file_path, file_size)
VALUES (1, 1, 3, 'pdf', 'lesson_1.pdf', 'G1/math/teacher_1/pdf/lesson_1.pdf', 1024000);
```

**التحقق:**
- يتم التحقق من وجود علاقة في `teacher_subject_grade` قبل السماح بالرفع
- إذا لم توجد العلاقة → خطأ 403 (Forbidden)

---

### مثال 3: جلب جميع ملفات معلم

**SQL Query:**
```sql
SELECT f.*, g.name_en as grade_name, s.name_en as subject_name
FROM files f
JOIN grades g ON f.grade_id = g.id
JOIN subjects s ON f.subject_id = s.id
WHERE f.teacher_id = 1;
```

**Laravel Query:**
```php
$teacher = Teacher::find(1);
$files = $teacher->files()->with(['grade', 'subject'])->get();
```

---

### مثال 4: جلب جميع المواد لصف معين

**SQL Query:**
```sql
SELECT DISTINCT s.*
FROM subjects s
JOIN teacher_subject_grade tsg ON s.id = tsg.subject_id
WHERE tsg.grade_id = 3;
```

**Laravel Query:**
```php
$grade = Grade::find(3);
$subjects = $grade->subjects()->get();
```

---

## الاستعلامات الشائعة

### 1. جلب جميع المعلمين لمادة معينة

```php
$subject = Subject::find(1);
$teachers = $subject->teachers()->get();
```

### 2. جلب جميع الصفوف لمعلم معين

```php
$teacher = Teacher::find(1);
$grades = $teacher->grades()->get();
```

### 3. التحقق من صلاحيات المعلم

```php
$teacher = Teacher::find(1);
$hasAccess = $teacher->hasAccessToGradeAndSubject($gradeId, $subjectId);
```

### 4. جلب جميع الملفات لمعلم معين

```php
$teacher = Teacher::find(1);
$files = $teacher->files()
    ->with(['grade', 'subject'])
    ->orderBy('created_at', 'desc')
    ->get();
```

### 5. جلب جميع الملفات لمادة في صف معين

```php
$files = File::where('subject_id', $subjectId)
    ->where('grade_id', $gradeId)
    ->with(['teacher', 'grade', 'subject'])
    ->get();
```

### 6. إحصائيات المعلم

```php
$teacher = Teacher::find(1);
$stats = [
    'total_files' => $teacher->files()->count(),
    'subjects_count' => $teacher->subjects()->distinct()->count(),
    'grades_count' => $teacher->grades()->distinct()->count(),
];
```

---

## قواعد الأمان والتحقق

### 1. التحقق من الصلاحيات قبل الرفع

```php
// في FileController::upload()
if (!$teacher->hasAccessToGradeAndSubject($gradeId, $subjectId)) {
    return response()->json([
        'message' => 'You do not have access to upload files for this grade and subject'
    ], 403);
}
```

### 2. التحقق من الملكية قبل الحذف

```php
// في FileController::destroy()
if ($file->teacher_id !== $teacher->id) {
    return response()->json([
        'message' => 'You do not have permission to delete this file'
    ], 403);
}
```

### 3. Cascade Delete

- عند حذف معلم → يتم حذف جميع ملفاته وعلاقاته تلقائياً
- عند حذف صف → يتم حذف جميع الملفات المرتبطة به
- عند حذف مادة → يتم حذف جميع الملفات المرتبطة بها

---

## ملخص العلاقات

| الجدول 1 | العلاقة | الجدول 2 | الجدول الوسيط |
|---------|---------|----------|---------------|
| Teacher | Many-to-Many | Subject | teacher_subject_grade |
| Teacher | Many-to-Many | Grade | teacher_subject_grade |
| Subject | Many-to-Many | Grade | teacher_subject_grade |
| Teacher | One-to-Many | File | - |
| Grade | One-to-Many | File | - |
| Subject | One-to-Many | File | - |
| Teacher | One-to-Many | TeacherSubjectGrade | - |

---

## الخلاصة

### ✅ المميزات:

1. **تصميم مرن:**
   - Many-to-Many-to-Many relationship بين Teacher, Subject, Grade
   - جدول pivot واحد (`teacher_subject_grade`) يربط الثلاثة

2. **الأمان:**
   - Foreign Keys مع CASCADE DELETE
   - Unique constraints لمنع التكرار
   - التحقق من الصلاحيات قبل العمليات

3. **الأداء:**
   - Indexes على Foreign Keys
   - علاقات محسّنة في Laravel Models
   - Eager Loading للعلاقات

4. **المرونة:**
   - معلم واحد يمكنه تدريس عدة مواد في عدة صفوف
   - مادة واحدة يمكن تدريسها من قبل عدة معلمين في عدة صفوف
   - صف واحد يحتوي على عدة مواد تُدرس من قبل عدة معلمين

---

**تاريخ الإعداد:** ديسمبر 2024  
**الحالة:** ✅ مكتمل ومُختبر  
**الإصدار:** 1.0.0

---

**تم إعداد التقرير بواسطة:** AI Assistant  
**التاريخ:** ديسمبر 2024

