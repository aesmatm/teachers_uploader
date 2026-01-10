# Teachers Uploader System (Full Stack)

نظام متكامل لإدارة ورفع وعرض المحتوى التعليمي، يتكون من لوحة تحكم للإدارة وتطبيق عرض للفصول الدراسية.

## 🏗️ المعمارية (Architecture)

يعمل النظام بالكامل داخل بيئة Docker مع الخدمات التالية:

| الخدمة | الوصف | الرابط (Local) |
|--------|-------|----------------|
| **Gateway (Nginx)** | بوابة مركزية توجه الطلبات للخدمات المناسبة | `http://localhost` |
| **App (Laravel)** | واجهة برمجية (API) لإدارة البيانات والملفات | `http://localhost/api` |
| **Dashboard (React)** | لوحة تحكم الويب للمعلمين والإداريين | `http://localhost/dashboard` |
| **Viewer (React)** | نسخة الويب من تطبيق العرض (للمعاينة) | `http://localhost/` |
| **DB (MySQL)** | قاعدة البيانات الرئيسية | داخلي (Port 3306) |
| **PhpMyAdmin** | واجهة إدارة قاعدة البيانات | `http://localhost:8080` |

بالإضافة إلى **تطبيق سطح المكتب (Electron EXE)** الذي يعمل على أجهزة الفصول (Client-side) ويتصل بالنظام عبر الشبكة.

---

## 🚀 التشغيل السريع (Quick Start)

### المتطلبات
- Docker Desktop (Windows/Mac/Linux)
- Node.js & NPM (لبناء تطبيق سطح المكتب فقط)

### 1. التشغيل (Docker)

قم بتشغيل النظام بالكامل بأمر واحد:

```bash
# بناء وتشغيل الحاويات
docker-compose up -d --build
```

### 2. استيراد قاعدة البيانات

إذا كان لديك ملف بيانات (`data.sql`)، قم باستيراده:

```powershell
Get-Content data.sql | docker-compose exec -T db mysql -u root -proot teachers_uploader
```

أو لتشغيل Migrations و Seeders من الصفر (بيانات تجريبية):

```bash
docker-compose exec app php artisan migrate:fresh --seed --force
```

---

## 🖥️ تطبيق سطح المكتب (Desktop Viewer)

تطبيق Electron للعرض داخل الفصول الدراسية.

### بناء التطبيق (Build EXE)

لبناء ملف التثبيت (`.exe`) على Windows:

```bash
cd classroom_viewer
npm install
npm run dist
```

ستجد الملف الناتج في: `classroom_viewer/dist-release/Teachers Classroom Viewer Setup 1.0.0.exe`

### إعداد الاتصال

بعد تثبيت التطبيق، تأكد من إعداد ملف `config.json` (بجانب الملف التنفيذي أو في مجلد التثبيت) ليشير إلى عنوان السيرفر الصحيح:

```json
{
    "apiBaseUrl": "http://SERVER-IP/api/viewer",
    "viewer_token": null,
    "classroom_code": null
}
```
*استبدل `SERVER-IP` بعنوان IP جهاز السيرفر (مثل `192.168.1.100`).*

---

## 🛠️ الأوامر المفيدة

### إدارة Docker

```bash
# إيقاف الخدمات
docker-compose down

# إيقاف الخدمات وحذف الـ Volumes (بيانات الداتابيز)
docker-compose down -v

# عرض السجلات (Logs)
docker-compose logs -f app
```

### إدارة Laravel (Backend)

```bash
# الدخول إلى سطر أوامر الحاوية
docker-compose exec app bash

# مسح الكاش
docker-compose exec app php artisan optimize:clear
```

---

## 🔐 بيانات الدخول الافتراضية (Seeders)

- **Admin:** `admin@example.com` / `admin123`
- **Teachers:** `ahmed@example.com` / `password123`
- **DB User:** `root` / `root`

---

## 📂 هيكلية المشروع

- `app/`, `routes/`, `config/` ... : **Laravel Backend**
- `frontend/` : **React Dashboard**
- `classroom_viewer/` : **Electron Viewer**
- `docker/` : **تكوينات Docker و Nginx**
- `docker-compose.yml` : **ملف تعريف الخدمات**
