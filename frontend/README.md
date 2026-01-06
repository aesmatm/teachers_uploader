# Teachers Uploader - Frontend (Phase 2)

## نظرة عامة

Frontend للمعلمين لرفع وإدارة الملفات. مبني بـ React + TypeScript + Vite.

## المتطلبات

- Node.js 18+
- npm أو yarn

## الإعداد والتشغيل

### 0. المتطلبات الأساسية

**يجب تثبيت Node.js أولاً:**
- تحميل من: https://nodejs.org/
- الإصدار المطلوب: Node.js 18+ و npm

### 1. تثبيت Dependencies

```bash
cd frontend
npm install
```

**ملاحظة مهمة:** إذا ظهر خطأ `Cannot find module '@vitejs/plugin-react'`، فهذا يعني أن الحزم لم تُثبت بعد. قم بتشغيل `npm install` أولاً.

### 2. إعداد ملف البيئة (اختياري)

```bash
cp .env.example .env
```

عدّل `.env` إذا كان Backend على port مختلف:
```env
VITE_API_URL=http://localhost:8000/api
```

### 3. تشغيل Development Server

```bash
npm run dev
```

التطبيق سيعمل على: `http://localhost:3000`

### 4. Build للإنتاج

```bash
npm run build
```

الملفات المبنية ستكون في مجلد `dist/`

## الميزات

- ✅ تسجيل الدخول للمعلمين
- ✅ رفع الملفات مع اختيار الصف والمادة ونوع الملف
- ✅ عرض ملفات المعلم في جدول
- ✅ حذف الملفات
- ✅ دعم العربية/الإنجليزية (RTL/LTR)
- ✅ واجهة مستخدم حديثة مع TailwindCSS
- ✅ Navigation بين الصفحات

## API Integration

التطبيق يتصل بـ Backend على: `http://localhost:8000/api`

**ملاحظة مهمة:** تأكد من أن Backend (Phase 1) يعمل قبل تشغيل Frontend.

## الشاشات

### 1. LoginScreen (`/login`)
- Email و Password
- Language toggle
- عند النجاح → redirect إلى `/upload`

### 2. UploadScreen (`/upload`)
- Select Grade (dropdown)
- Select Subject (filtered by grade)
- Select File Type (pdf, video, image, exam, worksheet)
- File input
- Submit button
- Success/Error messages

### 3. MyFilesScreen (`/my-files`)
- Table listing all teacher files
- Delete button for each file
- Empty state message

## التقنيات

- **React** 18.2.0
- **TypeScript** 5.2.2
- **Vite** 5.0.8
- **TailwindCSS** 3.3.6
- **React Router** 6.20.0
- **Axios** 1.6.2
- **i18next** 23.7.6

## هيكل المشروع

```
frontend/
├── src/
│   ├── components/      # مكونات قابلة لإعادة الاستخدام
│   │   ├── LanguageToggle.tsx
│   │   ├── Navigation.tsx
│   │   └── ProtectedRoute.tsx
│   ├── context/         # React Context
│   │   └── AuthContext.tsx
│   ├── i18n/           # الترجمة
│   │   ├── config.ts
│   │   └── locales/
│   │       ├── en.json
│   │       └── ar.json
│   ├── pages/           # الصفحات
│   │   ├── LoginScreen.tsx
│   │   ├── UploadScreen.tsx
│   │   └── MyFilesScreen.tsx
│   ├── services/        # API services
│   │   └── api.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## RTL/LTR Support

التطبيق يدعم العربية والإنجليزية مع:
- تغيير اتجاه النص (RTL/LTR)
- Language toggle في جميع الصفحات
- ترجمة كاملة للواجهة

## Authentication

- Token stored in `localStorage`
- Auto-redirect to login if token expired
- Protected routes require authentication

## ملاحظات

- Frontend يعمل على Port 3000
- Backend يجب أن يعمل على Port 8000
- Vite proxy configured للـ API calls
