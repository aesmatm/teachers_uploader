# Teachers Uploader - Phase 1 Backend Foundation

## نظرة عامة

هذا هو المرحلة الأولى من نظام رفع الملفات للمعلمين. هذه المرحلة تحتوي على **Backend فقط** بدون Frontend أو Admin Dashboard.

## المتطلبات

- Docker
- Docker Compose

## الإعداد والتشغيل

### Docker Architecture

Laravel runs on **PHP 8.2 + Apache** inside the `app` container. The application and database are containerized for environment consistency.

### 1. تشغيل Docker Containers

```bash
docker-compose up -d
```

### 2. تثبيت Dependencies

```bash
docker-compose exec app composer install
```

### 3. إعداد ملف البيئة

ملف `.env` سيتم إنشاؤه تلقائياً عند أول تشغيل. إذا لم يكن موجوداً:

```bash
docker-compose exec app bash -c "cat > .env << 'ENVEOF'
APP_NAME=TeachersUploader
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_TIMEZONE=UTC
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=teachers_uploader
DB_USERNAME=root
DB_PASSWORD=root
SESSION_DRIVER=database
FILESYSTEM_DISK=local
QUEUE_CONNECTION=database
CACHE_STORE=database
SANCTUM_STATEFUL_DOMAINS=localhost:8000
ENVEOF
"
```

### 4. توليد Application Key

```bash
docker-compose exec app php artisan key:generate
```

### 5. تشغيل Migrations

```bash
docker-compose exec app php artisan migrate --force
```

**ملاحظة**: استخدم `--force` لتجاوز التحذيرات في بيئة التطوير.

### 6. إضافة البيانات التجريبية (Seeders)

```bash
docker-compose exec app php artisan db:seed --force
```

هذا الأمر سيقوم بإضافة:
- 8 صفوف دراسية (KG1, KG2, G1-G6)
- 8 مواد دراسية (Math, Science, Arabic, English, Islamic, Social, Art, PE)
- 5 معلمين تجريبيين
- علاقات بين المعلمين والصفوف والمواد

**بيانات تسجيل الدخول:**

**مدير النظام:**
- Email: `admin@example.com` | Password: `admin123`

**المعلمين:**
- Email: `ahmed@example.com` | Password: `password123`
- Email: `fatima@example.com` | Password: `password123`
- Email: `mohammed@example.com` | Password: `password123`
- Email: `sara@example.com` | Password: `password123`
- Email: `omar@example.com` | Password: `password123`

### 7. الوصول للتطبيق

التطبيق متاح على: `http://localhost:8000`

**التحقق من أن كل شيء يعمل:**
```bash
# من المتصفح
http://localhost:8000

# يجب أن ترى:
{"message":"Teachers Uploader API - Phase 1","version":"1.0.0"}

# أو من PowerShell
Invoke-WebRequest -Uri http://localhost:8000 -Method GET
```

## هيكل قاعدة البيانات

### الجداول:

- **grades**: الصفوف الدراسية (KG1, G1, G2, ...)
- **subjects**: المواد الدراسية (math, science, arabic, ...)
- **teachers**: المعلمين
- **teacher_subject_grade**: العلاقة بين المعلم والمواد والصفوف
  - **ملاحظة مهمة**: الجدول يفرض UNIQUE constraint على `(teacher_id, subject_id, grade_id)` لمنع التكرار لنفس المجموعة
- **files**: الملفات المرفوعة

## هيكل تخزين الملفات

الملفات تُخزن في المسار التالي:

```
/storage/app/
  /{grade_code}/
    /{subject_code}/
      /teacher_{teacher_id}/
        /{file_type}/
          uploaded_file.ext
```

مثال:
```
/storage/app/KG1/math/teacher_1/pdf/lesson_1.pdf
```

**ملاحظة**: الملفات تُخزن في `storage/app` داخل container ويتم حفظها بشكل دائم عبر Docker volume خارج container.

## API Endpoints

### Authentication

**POST** `/api/auth/login`
- Headers: `Content-Type: application/json`
- Body: `{ "email": "teacher@example.com", "password": "password" }`
- Response: `{ "token": "...", "teacher": {...} }`
- Status: `200` عند النجاح

### Data Endpoints

**GET** `/api/grades`
- Headers: `Authorization: Bearer {token}`
- Returns: List of all grades
- Status: `200` عند النجاح، `401` إذا لم تكن مصادقاً

**GET** `/api/grades/{grade}/subjects`
- Headers: `Authorization: Bearer {token}`
- Parameters: `{grade}` - Grade ID أو code
- Returns: Subjects for a specific grade
- Status: `200` عند النجاح

**GET** `/api/subjects/{subject}/teachers`
- Headers: `Authorization: Bearer {token}`
- Parameters: `{subject}` - Subject ID أو code
- Returns: Teachers for a specific subject
- Status: `200` عند النجاح

### File Endpoints

**POST** `/api/files/upload`
- Headers: `Authorization: Bearer {token}`
- Body (multipart/form-data):
  - `file`: The file to upload
  - `grade_id`: Grade ID
  - `subject_id`: Subject ID
  - `file_type`: pdf, video, image, exam, worksheet
- Returns: Created file object

**GET** `/api/teachers/{teacher}/files`
- Headers: `Authorization: Bearer {token}`
- Returns: List of files for the teacher

**DELETE** `/api/files/{id}`
- Headers: `Authorization: Bearer {token}`
- Parameters: `{id}` - File ID
- Returns: `{ "message": "File deleted successfully" }`
- Status: `200` عند النجاح، `403` إذا لم تكن المالك

### Error Handling

API يتبع معايير HTTP status codes القياسية:
- `200`: نجاح العملية
- `201`: تم إنشاء المورد بنجاح
- `401`: غير مصرح (Authentication failed)
- `403`: ممنوع (Authorization failed)
- `422`: Validation errors
- `404`: المورد غير موجود

## قواعد الرفع

- **أنواع الملفات المسموحة**: pdf, mp4, jpg, jpeg, png, docx, pptx
- **الحد الأقصى لحجم الملف**: 200MB (تم إعداده في PHP و Laravel)
- **التحقق**: المعلم يمكنه رفع الملفات فقط للصفوف والمواد المرتبطة به في جدول `teacher_subject_grade`
- **الأمان**: الوصول للملفات يتم فقط عبر API المصادق عليه (authenticated API only)

## أوامر مفيدة

```bash
# الدخول إلى container
docker-compose exec app bash

# عرض جميع Routes
docker-compose exec app php artisan route:list

# مسح Route cache
docker-compose exec app php artisan route:clear

# تشغيل migrations
docker-compose exec app php artisan migrate --force

# إعادة تعيين قاعدة البيانات
docker-compose exec app php artisan migrate:fresh --force

# عرض logs
docker-compose logs -f app

# عرض logs لقاعدة البيانات
docker-compose logs -f db

# إعادة بناء container
docker-compose build app
docker-compose up -d app
```

## ملاحظات

- قاعدة البيانات: `teachers_uploader`
- MySQL Port: `3307` (تم تغييره من 3306 لتجنب التعارض مع XAMPP)
- App Port: `8000`
- جميع الملفات تُخزن في `storage/app` داخل container ويتم حفظها عبر Docker volume
- **Seeders**: تم إضافة Seeders للبيانات التجريبية (انظر قسم Seeders أدناه)

## استكشاف الأخطاء

### مشكلة: MySQL container يعيد التشغيل باستمرار

إذا كان MySQL container في حالة "Restarting"، تحقق من:
- لا تستخدم `MYSQL_USER=root` في docker-compose.yml (MySQL لا يسمح بذلك)
- استخدم `MYSQL_ROOT_PASSWORD` فقط

### مشكلة: 404 Not Found

إذا واجهت 404:
- تأكد من أن RouteServiceProvider مسجل في `config/app.php`
- شغّل: `docker-compose exec app php artisan route:clear`
- تحقق من Routes: `docker-compose exec app php artisan route:list`

### مشكلة: Port 3306 مستخدم

إذا كان Port 3306 مستخدم (XAMPP أو MySQL آخر):
- تم تغيير MySQL port تلقائياً إلى `3307` في docker-compose.yml
- يمكنك تغييره إلى أي port آخر حسب الحاجة

## التوقف عن التشغيل

```bash
docker-compose down
```

لحذف البيانات أيضاً:

```bash
docker-compose down -v
```

