import { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SubjectsScreen from './screens/SubjectsScreen';
import TeachersScreen from './screens/TeachersScreen';
import GradesScreen from './screens/GradesScreen';
import FilesScreen from './screens/FilesScreen';
import OfflineScreen from './components/OfflineScreen';
import TopBar from './components/TopBar';
import { useApiHealth } from './hooks/useApiHealth';
import './App.css';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const { t, i18n } = useTranslation();
  const { isOnline, isChecking, authError } = useApiHealth();

  // Set initial direction
  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
  }, [i18n.language]);

  // Disable context menu globally to prevent saving
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };
    document.addEventListener('contextmenu', handleContextMenu);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  // Show offline screen only if we've finished checking and we're offline
  if (!isChecking && !isOnline) {
    return <OfflineScreen onRetry={() => window.location.reload()} />;
  }

  if (!isChecking && authError) {
    const msg =
      i18n.language === 'ar'
        ? 'لا يمكن الاتصال لأن بيانات config.json غير صحيحة (apiBaseUrl / viewer_token / classroom_code).'
        : 'Cannot connect: config.json values are invalid (apiBaseUrl / viewer_token / classroom_code).';
    return <OfflineScreen message={msg} onRetry={() => window.location.reload()} />;
  }

  // Show loading state while checking
  if (isChecking) {
    return (
      <div className="app-container">
        <TopBar />
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 80px)' }}>
          <p className={i18n.language === 'ar' ? 'font-cairo' : ''} style={{ fontFamily: i18n.language === 'ar' ? 'Cairo, sans-serif' : undefined }}>
            {t('app.reconnecting')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <HashRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <div className="app-container">
          <TopBar />
          <Routes>
            <Route path="/" element={<GradesScreen />} />
            <Route path="/grades/:gradeId/subjects" element={<SubjectsScreen />} />
            <Route path="/subjects/:subjectId/teachers" element={<TeachersScreen />} />
            <Route path="/files" element={<FilesScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </HashRouter>
    </ErrorBoundary>
  );
}

export default App;
