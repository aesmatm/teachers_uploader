# البيانات التجريبية (Seeders)

## نظرة عامة

تم إنشاء Seeders لإضافة بيانات تجريبية للاختبار والتطوير.

## البيانات المُضافة

### 1. الصفوف الدراسية (Grades)
- KG1 - روضة أولى
- KG2 - روضة ثانية
- G1 - الصف الأول
- G2 - الصف الثاني
- G3 - الصف الثالث
- G4 - الصف الرابع
- G5 - الصف الخامس
- G6 - الصف السادس

### 2. المواد الدراسية (Subjects)
- Math - الرياضيات
- Science - العلوم
- Arabic - اللغة العربية
- English - اللغة الإنجليزية
- Islamic Studies - التربية الإسلامية
- Social Studies - الدراسات الاجتماعية
- Art - التربية الفنية
- Physical Education - التربية البدنية

### 3. مدير النظام (Admin)

| الاسم (عربي) | الاسم (إنجليزي) | Email | Password |
|-------------|----------------|-------|----------|
| مدير النظام | System Administrator | admin@example.com | admin123 |

**ملاحظة:** Admin يمكنه تسجيل الدخول مثل المعلمين، لكن لا توجد صلاحيات خاصة حالياً (سيتم إضافتها في مرحلة لاحقة).

### 4. المعلمين (Teachers)

| الاسم (عربي) | الاسم (إنجليزي) | Email | Password |
|-------------|----------------|-------|----------|
| أحمد علي | Ahmed Ali | ahmed@example.com | password123 |
| فاطمة حسن | Fatima Hassan | fatima@example.com | password123 |
| محمد إبراهيم | Mohammed Ibrahim | mohammed@example.com | password123 |
| سارة أحمد | Sara Ahmed | sara@example.com | password123 |
| عمر خالد | Omar Khalid | omar@example.com | password123 |

### 5. العلاقات (Teacher-Subject-Grade)

**Ahmed (أحمد):**
- Math - G1
- Math - G2

**Fatima (فاطمة):**
- Science - G1
- Science - G2
- Science - G3

**Mohammed (محمد):**
- Arabic - G1
- Arabic - G2
- Arabic - G3
- Arabic - G4

**Sara (سارة):**
- English - G2
- English - G3

**Omar (عمر):**
- Islamic Studies - G1
- Islamic Studies - G2
- Islamic Studies - G3

## كيفية الاستخدام

### تشغيل Seeders

```bash
docker-compose exec app php artisan db:seed --force
```

### إعادة تعيين قاعدة البيانات مع Seeders

```bash
docker-compose exec app php artisan migrate:fresh --seed --force
```

هذا الأمر سيقوم بـ:
1. حذف جميع الجداول
2. إعادة إنشاء الجداول
3. إضافة البيانات التجريبية

### تشغيل Seeder محدد

```bash
docker-compose exec app php artisan db:seed --class=TeacherSeeder --force
```

## الملفات

- `database/seeders/DatabaseSeeder.php` - Seeder الرئيسي
- `database/seeders/GradeSeeder.php` - بيانات الصفوف
- `database/seeders/SubjectSeeder.php` - بيانات المواد
- `database/seeders/AdminSeeder.php` - بيانات مدير النظام
- `database/seeders/TeacherSeeder.php` - بيانات المعلمين
- `database/seeders/TeacherSubjectGradeSeeder.php` - العلاقات

## ملاحظات

- **Admin**: Email: `admin@example.com` | Password: `admin123`
- جميع كلمات المرور للمعلمين: `password123`
- يمكنك تعديل البيانات في ملفات Seeders حسب الحاجة
- العلاقات تم إعدادها بحيث يمكن للمعلمين رفع الملفات للصفوف والمواد المرتبطة بهم فقط
- **Admin** لا يحتوي على علاقات مع الصفوف والمواد (يمكنه تسجيل الدخول لكن لا يمكنه رفع ملفات حالياً)

## اختبار البيانات

بعد تشغيل Seeders، يمكنك:

1. **تسجيل الدخول** باستخدام أي من حسابات المعلمين
2. **رفع ملف** للصف والمواد المرتبطة بالمعلم
3. **عرض الملفات** في صفحة "My Files"

**مثال:**
- سجل دخول بـ `ahmed@example.com`
- يمكنه رفع ملفات Math للصف G1 أو G2 فقط
- لا يمكنه رفع ملفات Science لأنها غير مرتبطة به

