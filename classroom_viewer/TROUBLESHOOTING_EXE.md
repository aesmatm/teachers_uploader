# استكشاف أخطاء EXE وإصلاحها

## المشاكل الشائعة وحلولها

### 1. التطبيق لا يفتح (لا يظهر شيء)

**الأسباب المحتملة:**
- ملف `dist/index.html` غير موجود
- ملف `dist-electron/main.js` غير موجود
- خطأ في تحميل config.json

**الحل:**
```bash
cd classroom_viewer
npm run build
npm run build:electron
npm run dist
```

### 2. خطأ "Failed to load application files"

**السبب:** المسار إلى `index.html` غير صحيح

**الحل:**
- تأكد من أن `dist/index.html` موجود
- تأكد من أن `electron-builder.yml` يحتوي على `dist/**/*` في `files`

### 3. خطأ في قراءة config.json

**السبب:** ملف `config.json` غير موجود في `resources` folder

**الحل:**
- تأكد من أن `electron-builder.yml` يحتوي على:
  ```yaml
  extraResources:
    - from: config.json
      to: config.json
  ```

### 4. التطبيق يفتح لكن لا يتصل بالـ API

**الأسباب المحتملة:**
- `config.json` يحتوي على قيم افتراضية
- الـ API server غير متاح
- الـ token غير صحيح

**الحل:**
1. افتح `config.json` في مجلد التثبيت
2. حدث القيم:
   - `apiBaseUrl`: عنوان الـ API server
   - `viewer_token`: الـ token من Admin Dashboard
   - `classroom_code`: رمز الفصل

### 5. كيفية رؤية الأخطاء في Production

**الطريقة 1: من Command Line**
```bash
cd "C:\Program Files\Teachers Classroom Viewer"
"Teachers Classroom Viewer.exe"
```

**الطريقة 2: Windows Event Viewer**
1. افتح Event Viewer
2. Windows Logs → Application
3. ابحث عن "Teachers Classroom Viewer"

**الطريقة 3: إضافة DevTools في Production (للاختبار فقط)**
في `electron/main.ts`، أضف:
```typescript
if (!isDev) {
  mainWindow.webContents.openDevTools(); // للاختبار فقط
}
```

### 6. التحقق من الملفات المطلوبة

```bash
npm run test:exe
```

هذا الأمر يتحقق من:
- وجود EXE
- وجود `dist/index.html`
- وجود `dist-electron/main.js`
- وجود `config.json`

### 7. إعادة بناء كاملة

```bash
cd classroom_viewer
npm run clean
npm install
npm run build
npm run build:electron
npm run dist
```

### 8. مشاكل ASAR

إذا كان هناك مشاكل في قراءة الملفات من `app.asar`:
- تأكد من أن `asarUnpack` في `electron-builder.yml` يحتوي على:
  ```yaml
  asarUnpack:
    - node_modules/react-pdf/dist/*
    - node_modules/pdfjs-dist/build/*
  ```

## نصائح للتصحيح

1. **اختبر في Development Mode أولاً:**
   ```bash
   npm run electron:dev
   ```

2. **تحقق من Console Logs:**
   - في Development Mode: DevTools مفتوحة تلقائياً
   - في Production: أضف `console.log` في `main.ts` وافتح من Command Line

3. **تحقق من المسارات:**
   - `app.getAppPath()`: مسار `app.asar`
   - `process.resourcesPath`: مسار `resources` folder
   - `__dirname`: مسار الملف الحالي

4. **تحقق من config.json:**
   - يجب أن يكون في `resources/config.json` بعد التثبيت
   - يمكن تعديله بعد التثبيت

## الاتصال بالدعم

إذا استمرت المشكلة:
1. سجل الأخطاء من Console
2. التقط صورة لرسالة الخطأ
3. تحقق من `config.json`
4. تأكد من أن الـ API server يعمل


