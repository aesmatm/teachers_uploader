# دليل التثبيت - Frontend

## المتطلبات الأساسية

1. **Node.js 18+** - تحميل من: https://nodejs.org/
2. **npm** - يأتي مع Node.js تلقائياً

## خطوات التثبيت

### 1. التحقق من تثبيت Node.js

```bash
node --version
npm --version
```

يجب أن ترى أرقام الإصدارات.

### 2. تثبيت Dependencies

```bash
cd frontend
npm install
```

هذا الأمر سيقوم بتثبيت جميع الحزم المطلوبة من `package.json`.

**الوقت المتوقع:** 2-5 دقائق حسب سرعة الإنترنت.

### 3. التحقق من التثبيت

بعد التثبيت، يجب أن ترى مجلد `node_modules` في مجلد `frontend/`.

### 4. تشغيل Development Server

```bash
npm run dev
```

التطبيق سيعمل على: `http://localhost:3000`

## حل المشاكل الشائعة

### خطأ: `Cannot find module '@vitejs/plugin-react'`

**السبب:** الحزم لم تُثبت بعد.

**الحل:**
```bash
cd frontend
npm install
```

### خطأ: `npm: command not found`

**السبب:** Node.js غير مثبت.

**الحل:** قم بتثبيت Node.js من: https://nodejs.org/

### خطأ: `EACCES: permission denied`

**السبب:** مشكلة في الصلاحيات.

**الحل (Windows):** شغّل PowerShell كـ Administrator

**الحل (Linux/Mac):** استخدم `sudo npm install` (غير مستحسن) أو استخدم `nvm`

## أوامر مفيدة

```bash
# تثبيت الحزم
npm install

# تشغيل Development Server
npm run dev

# Build للإنتاج
npm run build

# Preview Production Build
npm run preview

# مسح node_modules وإعادة التثبيت
rm -rf node_modules package-lock.json
npm install
```

## ملاحظات

- بعد `npm install`، سيتم إنشاء مجلد `node_modules` (حوالي 200-300 MB)
- لا تقم برفع `node_modules` إلى Git (موجود في `.gitignore`)
- إذا واجهت مشاكل، جرب حذف `node_modules` و `package-lock.json` وإعادة التثبيت

