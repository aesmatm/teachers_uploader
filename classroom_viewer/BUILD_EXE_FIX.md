# حل مشكلة "file is locked" عند بناء EXE

## المشكلة

عند محاولة بناء EXE، تظهر رسالة خطأ:

```
The process cannot access the file because it is being used by another process.
```

## الحلول

### الحل 1: إغلاق جميع النوافذ (الأسهل)

1. أغلق أي نافذة للتطبيق "Teachers Classroom Viewer" إن كانت مفتوحة
2. أغلق Windows Explorer إذا كان مفتوحاً على مجلد `dist/`
3. أغلق أي برنامج آخر قد يكون يفتح ملف `app.asar`
4. ثم شغل:
   ```bash
   npm run dist
   ```

### الحل 2: إعادة تشغيل الكمبيوتر

إذا لم يعمل الحل 1، أعد تشغيل الكمبيوتر ثم شغل:

```bash
npm run dist
```

### الحل 3: حذف المجلد يدوياً

1. افتح Command Prompt كـ Administrator
2. شغل:
   ```cmd
   cd D:\xampp_clean\htdocs\teachers_uploader\classroom_viewer
   rmdir /s /q "dist\win-unpacked"
   ```
3. ثم شغل:
   ```bash
   npm run dist
   ```

### الحل 4: استخدام مجلد إخراج مختلف (مؤقت)

عدل `electron-builder.yml`:

```yaml
directories:
  output: dist-new # بدلاً من dist
```

ثم شغل:

```bash
npm run dist
```

بعدها انقل الملفات من `dist-new/` إلى `dist/` يدوياً.

## ملاحظات

- الملف `app.asar` قد يكون قيد الاستخدام من:
  - التطبيق نفسه إذا كان يعمل
  - Windows Explorer إذا كان يعرض المجلد
  - برامج مكافحة الفيروسات
  - أي برنامج آخر يفحص الملف

## بعد البناء الناجح

سيتم إنشاء:

- `dist/Teachers Classroom Viewer-Setup.exe` - ملف التثبيت
- `dist/win-unpacked/Teachers Classroom Viewer.exe` - النسخة المحمولة

