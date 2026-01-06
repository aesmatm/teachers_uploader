# إصلاح مشكلة EXE على Windows

## المشكلة
بعد تحميل EXE، لا يعمل التطبيق على Windows.

## الأسباب المحتملة

### 1. ملفات مفقودة في البناء
- `dist/index.html` غير موجود
- `dist-electron/main.js` غير موجود
- `config.json` غير موجود في `resources/`

### 2. مسارات خاطئة
- Electron لا يجد `index.html`
- Electron لا يجد `preload.js`
- Electron لا يجد `config.json`

### 3. مشاكل ASAR
- الملفات غير معبأة بشكل صحيح في `app.asar`
- مسارات داخل ASAR خاطئة

## الحلول

### الخطوة 1: التحقق من البنية
شغل:
```bash
cd classroom_viewer
npm run debug:exe
```

هذا سيعرض:
- الملفات الموجودة في `dist/`
- محتويات `win-unpacked/`
- موقع `app.asar`
- موقع EXE

### الخطوة 2: فحص ملفات البناء
تأكد من وجود:
- `dist/index.html` ✅
- `dist/assets/*` ✅
- `dist-electron/main.js` ✅
- `dist-electron/preload.js` ✅
- `config.json` ✅

### الخطوة 3: إعادة البناء
```bash
cd classroom_viewer
npm run kill:electron
npm run clean:dist
npm run build
npm run build:electron
npm run dist
```

### الخطوة 4: فحص السجلات
إذا فشل التطبيق في التشغيل:
1. افتح `%APPDATA%\Teachers Classroom Viewer\viewer.log`
2. ابحث عن أخطاء تحميل الملفات
3. تحقق من المسارات المذكورة

### الخطوة 5: استخراج ASAR للفحص
```bash
cd classroom_viewer
npx asar extract dist/win-unpacked/resources/app.asar dist/win-unpacked/resources/app-extracted
```

ثم افحص:
- `app-extracted/dist/index.html` - يجب أن يكون موجوداً
- `app-extracted/dist-electron/main.js` - يجب أن يكون موجوداً
- `app-extracted/config.json` - يجب أن يكون موجوداً

## الإصلاحات المطبقة

### 1. تحسين معالجة المسارات
- `main.ts` الآن يبحث في عدة مسارات محتملة
- إضافة سجلات مفصلة لتشخيص المشاكل
- معالجة أخطاء أفضل مع رسائل واضحة

### 2. تحسين معالجة preload.js
- البحث في عدة مواقع محتملة
- رسائل تحذير إذا لم يُعثر على الملف

### 3. إضافة سجلات في Production
- جميع السجلات تُحفظ في `viewer.log`
- سجلات مفصلة للمسارات والملفات

## اختبار EXE

### بعد البناء:
1. افتح `dist/Teachers Classroom Viewer Setup 1.0.0.exe`
2. ثبت التطبيق
3. شغّل التطبيق
4. إذا فشل، افتح `viewer.log` للتحقق من الأخطاء

### إذا لم يعمل:
1. شغّل `npm run debug:exe` للتحقق من البنية
2. افحص `viewer.log` للأخطاء
3. استخرج `app.asar` وافحص محتوياته
4. تأكد من أن جميع الملفات موجودة في `dist/` قبل البناء

## ملاحظات مهمة

- **config.json**: يجب أن يكون موجوداً في `resources/` بعد البناء
- **index.html**: يجب أن يكون في `app.asar/dist/index.html`
- **main.js**: يجب أن يكون في `app.asar/dist-electron/main.js`
- **preload.js**: يجب أن يكون بجانب `main.js`

## إذا استمرت المشكلة

1. أرسل محتويات `viewer.log`
2. أرسل نتائج `npm run debug:exe`
3. أرسل لقطة شاشة لرسالة الخطأ (إن وجدت)

