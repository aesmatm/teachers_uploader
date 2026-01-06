# أوامر التثبيت - Teachers Uploader

## المتطلبات الأساسية (على جهازك)

- Docker Desktop (أو Docker + Docker Compose)
- Git (اختياري)

## خطوات التثبيت الكاملة

### 1. تشغيل Docker Containers

```bash
docker-compose up -d
```

هذا الأمر سيقوم بـ:
- بناء Laravel container (PHP 8.2 + Apache)
- تشغيل MySQL container
- ربط الـ containers ببعضها

**التحقق من أن الـ containers تعمل:**
```bash
docker-compose ps
```

### 2. تثبيت Laravel Dependencies (Composer)

```bash
docker-compose exec app composer install
```

هذا الأمر سيقوم بتثبيت:
- Laravel Framework
- Laravel Sanctum
- جميع المكتبات المطلوبة في `composer.json`

**ملاحظة:** قد يستغرق هذا الأمر بضع دقائق في المرة الأولى.

### 3. إعداد ملف البيئة (.env)

```bash
docker-compose exec app cp .env.example .env
```

أو يدوياً:
```bash
docker-compose exec app bash
# داخل container
cp .env.example .env
exit
```

### 4. توليد Application Key

```bash
docker-compose exec app php artisan key:generate
```

### 5. تشغيل Migrations (إنشاء الجداول)

```bash
docker-compose exec app php artisan migrate
```

### 6. التحقق من أن كل شيء يعمل

افتح المتصفح على: `http://localhost:8000`

يجب أن ترى رسالة JSON:
```json
{
  "message": "Teachers Uploader API - Phase 1",
  "version": "1.0.0"
}
```

## أوامر مفيدة إضافية

### الدخول إلى Container

```bash
docker-compose exec app bash
```

### عرض Logs

```bash
# جميع الـ containers
docker-compose logs -f

# Laravel app فقط
docker-compose logs -f app

# MySQL فقط
docker-compose logs -f db
```

### إعادة بناء Container (بعد تعديل Dockerfile)

```bash
docker-compose build
docker-compose up -d
```

### إعادة تعيين قاعدة البيانات

```bash
docker-compose exec app php artisan migrate:fresh
```

**تحذير:** هذا سيحذف جميع البيانات!

### تثبيت مكتبة جديدة

```bash
docker-compose exec app composer require vendor/package-name
```

### تحديث المكتبات

```bash
docker-compose exec app composer update
```

### إيقاف الـ Containers

```bash
docker-compose stop
```

### إيقاف وحذف الـ Containers

```bash
docker-compose down
```

### إيقاف وحذف الـ Containers مع البيانات

```bash
docker-compose down -v
```

**تحذير:** هذا سيحذف قاعدة البيانات أيضاً!

## استكشاف الأخطاء

### المشكلة: Container لا يعمل

```bash
# تحقق من الحالة
docker-compose ps

# شوف الـ logs
docker-compose logs app

# أعد البناء
docker-compose build --no-cache
docker-compose up -d
```

### المشكلة: Composer install فشل

```bash
# تأكد أن الـ container يعمل
docker-compose ps

# حاول مرة أخرى
docker-compose exec app composer install --no-interaction
```

### المشكلة: قاعدة البيانات لا تتصل

```bash
# تحقق من أن MySQL container يعمل
docker-compose ps db

# تحقق من الـ logs
docker-compose logs db

# تحقق من إعدادات .env
docker-compose exec app cat .env | grep DB_
```

### المشكلة: Port 8000 مستخدم

عدّل `docker-compose.yml`:
```yaml
ports:
  - "8001:80"  # استخدم port آخر
```

ثم:
```bash
docker-compose up -d
```

## ملاحظات مهمة

1. **أول مرة:** قد يستغرق التثبيت 5-10 دقائق
2. **الملفات:** جميع الملفات محفوظة في مجلد المشروع
3. **قاعدة البيانات:** البيانات محفوظة في Docker volume
4. **التطوير:** أي تعديل على الكود يظهر مباشرة (بعد composer install)

## التحقق النهائي

بعد التثبيت، جرب:

```bash
# 1. تحقق من API
curl http://localhost:8000

# 2. تحقق من قاعدة البيانات
docker-compose exec db mysql -u root -proot -e "SHOW DATABASES;"

# 3. تحقق من Laravel
docker-compose exec app php artisan --version
```

---

**جاهز!** 🎉

