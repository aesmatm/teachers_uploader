# دليل تشغيل النظام - Teachers Uploader System

## 📋 المتطلبات الأساسية

1. **XAMPP** (MySQL + Apache)
2. **Node.js 18+** و **npm**
3. **PHP 8.1+** (يأتي مع XAMPP)
4. **Composer** (لإدارة Laravel dependencies)

---

## 🗄️ الخطوة 1: إعداد قاعدة البيانات

### 1.1 تشغيل XAMPP

1. افتح **XAMPP Control Panel**
2. شغّل **Apache** و **MySQL**
3. تأكد من أن الـ ports تعمل:
   - Apache: `80` أو `8080`
   - MySQL: `3306`

### 1.2 إنشاء قاعدة البيانات

1. افتح **phpMyAdmin**: `http://localhost/phpmyadmin`
2. أنشئ قاعدة بيانات جديدة:
   - اسم: `teachers_uploader`
   - Collation: `utf8mb4_unicode_ci`

### 1.3 تشغيل Migrations

#### الطريقة 1: استخدام Laravel Migrations (إذا كان PHP متاح في PATH)

```bash
cd d:\xampp_clean\htdocs\teachers_uploader
php artisan migrate
```

#### الطريقة 2: تشغيل SQL مباشرة (مُوصى به)

1. افتح **phpMyAdmin**
2. اختر قاعدة البيانات: `teachers_uploader`
3. افتح تبويب **SQL**
4. شغّل الملفات التالية بالترتيب:

**أولاً: Phase 6 Tables**
- انسخ محتوى: `database/migrations/phase6_tables.sql`
- الصق في phpMyAdmin واضغط **Go**

**ثانياً: Phase 7 Teaching Mode**
- انسخ محتوى: `database/migrations/phase7_teaching_mode.sql`
- الصق في phpMyAdmin واضغط **Go**

---

## 🔧 الخطوة 2: إعداد Laravel Backend

### 2.1 إعداد ملف `.env`

تأكد من أن ملف `.env` يحتوي على:

```env
APP_NAME=TeachersUploader
APP_ENV=local
APP_KEY=base64:YOUR_APP_KEY_HERE
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=teachers_uploader
DB_USERNAME=root
DB_PASSWORD=

# CORS
SANCTUM_STATEFUL_DOMAINS=localhost:3000,localhost:5173
SESSION_DOMAIN=localhost
```

### 2.2 تثبيت Composer Dependencies

```bash
cd d:\xampp_clean\htdocs\teachers_uploader
composer install
```

### 2.3 توليد Application Key (إذا لم يكن موجوداً)

```bash
php artisan key:generate
```

### 2.4 تشغيل Laravel Server

```bash
php artisan serve
```

**النتيجة:** Backend يعمل على `http://localhost:8000`

---

## 🎨 الخطوة 3: تشغيل Frontend (لوحة الإدارة)

### 3.1 تثبيت Dependencies

```bash
cd frontend
npm install
```

### 3.2 تشغيل Development Server

```bash
npm run dev
```

**النتيجة:** Frontend يعمل على `http://localhost:3000`

---

## 🖥️ الخطوة 4: تشغيل Classroom Viewer (Electron)

### 4.1 تثبيت Dependencies

```bash
cd classroom_viewer
npm install
```

### 4.2 إعداد `config.json`

افتح `classroom_viewer/config.json` وعدّل:

```json
{
  "apiBaseUrl": "http://YOUR_SERVER_IP:8000/api/viewer",
  "viewer_token": null,
  "classroom_code": null,
  "reconnectInterval": 5000,
  "cacheEnabled": true
}
```

**ملاحظات:**
- استبدل `YOUR_SERVER_IP` بـ IP جهازك على الشبكة المحلية (مثلاً: `192.168.1.100`)
- `viewer_token` و `classroom_code` ستحصل عليهما من لوحة الإدارة بعد إنشاء فصل دراسي

### 4.3 تشغيل Classroom Viewer

#### للتطوير (Development):

```bash
npm run electron:dev
```

أو بشكل منفصل:

```bash
# Terminal 1: Vite Dev Server
npm run dev

# Terminal 2: Electron (بعد أن يعمل Vite)
electron .
```

#### للإنتاج (Build EXE):

```bash
npm run dist
```

سيتم إنشاء ملف التثبيت في: `dist/TeachersClassroomViewer-Setup.exe`

---

## 🚀 خطوات التشغيل السريع (Quick Start)

### في Terminal 1: Laravel Backend

```bash
cd d:\xampp_clean\htdocs\teachers_uploader
php artisan serve
```

### في Terminal 2: Frontend (Admin Dashboard)

```bash
cd frontend
npm run dev
```

### في Terminal 3: Classroom Viewer (اختياري)

```bash
cd classroom_viewer
npm run electron:dev
```

---

## 🔐 بيانات تسجيل الدخول الافتراضية

### Admin (لوحة الإدارة):
- **Email:** `admin@example.com`
- **Password:** `admin123`

### Teacher (للمعلمين):
- **Email:** `ahmed@example.com`
- **Password:** `password123`

---

## 📍 الوصول للتطبيقات

| التطبيق | الرابط | الوصف |
|---------|--------|--------|
| **Backend API** | `http://localhost:8000` | Laravel API |
| **Admin Dashboard** | `http://localhost:3000` | لوحة الإدارة (React) |
| **Classroom Viewer** | Electron App | تطبيق الفصل الدراسي |

---

## ⚙️ إعداد Classroom Viewer (للاستخدام الفعلي)

### 1. إنشاء فصل دراسي من لوحة الإدارة

1. سجّل الدخول كـ Admin: `http://localhost:3000/admin/dashboard`
2. اذهب إلى **Classroom Management** (`/admin/classrooms`)
3. أنشئ فصل دراسي جديد:
   - **Code:** `CLASS_A` (مثلاً)
   - **Name (EN):** `Classroom A`
   - **Name (AR):** `الفصل أ`
   - **Grade:** اختر صف
   - **Teaching Mode Enabled:** ✅

### 2. توليد Viewer Token

1. افتح تفاصيل الفصل الدراسي
2. اضغط **Generate Token**
3. انسخ الرمز المولّد (سيظهر مرة واحدة فقط!)

### 3. تحديث `config.json` في Classroom Viewer

```json
{
  "apiBaseUrl": "http://192.168.1.100:8000/api/viewer",
  "viewer_token": "YOUR_GENERATED_TOKEN_HERE",
  "classroom_code": "CLASS_A",
  "reconnectInterval": 5000,
  "cacheEnabled": true
}
```

---

## 🎯 استخدام Teaching Mode (Phase 7)

### تفعيل وضع التدريس:

1. **Hotkey:** اضغط `Ctrl + Alt + T`
2. **Gesture:** اضغط 5 مرات في الزاوية اليمنى العلوية من الشاشة

### أدوات الرسم:

- **✏️ Pen:** قلم للرسم
- **🖍️ Highlighter:** قلم تمييز
- **🧽 Eraser:** ممحاة
- **↩️ Undo:** تراجع
- **↪️ Redo:** إعادة
- **🗑️ Clear Page:** مسح الصفحة
- **🧹 Clear All:** مسح الكل

### ملاحظات:

- وضع التدريس ينطفئ تلقائياً بعد 60 دقيقة من عدم النشاط
- التعليقات التوضيحية **لا يتم حفظها** (في الذاكرة فقط)
- يمكن للمدير تعطيل وضع التدريس من لوحة الإدارة

---

## 🐛 حل المشاكل الشائعة

### مشكلة: `php artisan` لا يعمل

**الحل:** استخدم المسار الكامل:
```bash
D:\xampp_clean\php\php.exe artisan serve
```

### مشكلة: قاعدة البيانات غير موجودة

**الحل:** 
1. افتح phpMyAdmin
2. أنشئ قاعدة بيانات: `teachers_uploader`
3. شغّل SQL migrations يدوياً

### مشكلة: Classroom Viewer لا يتصل بالـ Backend

**الحل:**
1. تأكد من أن `apiBaseUrl` في `config.json` صحيح
2. تأكد من أن Backend يعمل على `http://localhost:8000`
3. تأكد من أن `viewer_token` صحيح
4. تحقق من CORS في `config/cors.php`

### مشكلة: Teaching Mode لا يعمل

**الحل:**
1. تأكد من تشغيل migration: `phase7_teaching_mode.sql`
2. تأكد من أن `teaching_mode_enabled = 1` في جدول `classrooms`
3. تحقق من أن Classroom Viewer يستخدم token صحيح

### مشكلة: `npm install` فشل

**الحل:**
```bash
# مسح cache وإعادة التثبيت
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 ملاحظات مهمة

1. **XAMPP يجب أن يعمل** قبل تشغيل Laravel
2. **قاعدة البيانات** يجب أن تكون موجودة ومهيأة
3. **CORS** يجب أن يكون مفعّل للسماح بـ Frontend و Classroom Viewer
4. **Viewer Token** يجب أن يكون صحيحاً ومفعّلاً
5. **Teaching Mode** يحتاج إلى migration Phase 7

---

## ✅ Checklist قبل التشغيل

- [ ] XAMPP يعمل (Apache + MySQL)
- [ ] قاعدة البيانات `teachers_uploader` موجودة
- [ ] Migrations تم تشغيلها (Phase 6 + Phase 7)
- [ ] ملف `.env` موجود ومُعدّ بشكل صحيح
- [ ] `composer install` تم بنجاح
- [ ] `npm install` تم في `frontend/` و `classroom_viewer/`
- [ ] Laravel Server يعمل على port 8000
- [ ] Frontend يعمل على port 3000
- [ ] Classroom Viewer `config.json` مُعدّ بشكل صحيح

---

## 🎉 جاهز للاستخدام!

بعد اتباع جميع الخطوات، النظام جاهز للاستخدام:

1. **Admin Dashboard:** `http://localhost:3000/admin/dashboard`
2. **Teacher Upload:** `http://localhost:3000/upload`
3. **Classroom Viewer:** Electron App (شاشة كاملة)

**استمتع بالاستخدام! 🚀**

