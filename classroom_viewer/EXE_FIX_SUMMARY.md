# ملخص إصلاحات EXE على Windows

## المشاكل التي تم إصلاحها

### 1. تحسين معالجة المسارات في Production
- **المشكلة**: Electron لا يجد `index.html` في production mode
- **الحل**: 
  - استخدام المسار النسبي من `__dirname` (الأكثر موثوقية في ASAR)
  - إضافة مسارات بديلة للتحميل
  - استخدام `file://` URL كحل أخير

### 2. تحسين معالجة preload.js
- **المشكلة**: قد لا يجد Electron `preload.js`
- **الحل**: البحث في عدة مواقع محتملة مع رسائل تحذير واضحة

### 3. إضافة سجلات مفصلة
- **المشكلة**: صعوبة تشخيص المشاكل في production
- **الحل**: 
  - جميع السجلات تُحفظ في `%APPDATA%\Teachers Classroom Viewer\viewer.log`
  - سجلات مفصلة للمسارات والملفات
  - رسائل خطأ واضحة للمستخدم

### 4. إضافة أدوات التشخيص
- **`npm run debug:exe`**: فحص بنية EXE والملفات
- **`npm run test:exe`**: التحقق من الملفات المطلوبة

## الملفات المعدلة

1. **`electron/main.ts`**:
   - تحسين تحميل `index.html` مع مسارات متعددة
   - تحسين البحث عن `preload.js`
   - إضافة سجلات مفصلة
   - معالجة أخطاء أفضل

2. **`scripts/debug-exe.cjs`**: جديد
   - فحص بنية EXE
   - عرض الملفات الموجودة
   - التحقق من `app.asar`

3. **`FIX_EXE_WINDOWS.md`**: جديد
   - دليل شامل لحل المشاكل
   - خطوات التشخيص
   - حلول للمشاكل الشائعة

## كيفية البناء بعد الإصلاحات

```bash
cd classroom_viewer

# 1. تنظيف وإغلاق العمليات
npm run kill:electron
npm run clean:dist

# 2. التحقق من التبعيات
npm run build:check

# 3. بناء React
npm run build

# 4. بناء Electron
npm run build:electron

# 5. بناء EXE
npm run dist
```

## اختبار EXE

### بعد البناء:
1. افتح `dist/Teachers Classroom Viewer Setup 1.0.0.exe`
2. ثبت التطبيق
3. شغّل التطبيق من قائمة Start أو Desktop shortcut

### إذا لم يعمل:
1. **افحص السجلات**:
   ```
   %APPDATA%\Teachers Classroom Viewer\viewer.log
   ```

2. **شغّل أداة التشخيص**:
   ```bash
   npm run debug:exe
   ```

3. **استخرج ASAR للفحص**:
   ```bash
   npx asar extract dist/win-unpacked/resources/app.asar dist/win-unpacked/resources/app-extracted
   ```

4. **تحقق من الملفات**:
   - `app-extracted/dist/index.html` ✅
   - `app-extracted/dist-electron/main.js` ✅
   - `app-extracted/dist-electron/preload.js` ✅

## المسارات في Production

عند تشغيل EXE:
- `__dirname` = `app.asar/dist-electron/main.js`
- `app.getAppPath()` = مسار إلى `app.asar`
- `index.html` = `app.asar/dist/index.html`
- `config.json` = `resources/config.json` (خارج ASAR)

الكود الآن يستخدم:
1. المسار النسبي من `__dirname` أولاً (الأكثر موثوقية)
2. المسار من `app.getAppPath()` كبديل
3. `file://` URL كحل أخير

## ملاحظات مهمة

- **config.json**: يجب أن يكون موجوداً في `resources/` (خارج ASAR) لأن `extraResources` يضعه هناك
- **index.html**: داخل ASAR في `app.asar/dist/index.html`
- **main.js & preload.js**: داخل ASAR في `app.asar/dist-electron/`

## إذا استمرت المشكلة

1. أرسل محتويات `viewer.log`
2. أرسل نتائج `npm run debug:exe`
3. أرسل لقطة شاشة لرسالة الخطأ
4. أرسل معلومات النظام (Windows version, architecture)

