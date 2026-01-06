import React from 'react';
import { useTranslation } from 'react-i18next';
import './OfflineScreen.css';

interface OfflineScreenProps {
  onRetry: () => void;
}

const OfflineScreen: React.FC<OfflineScreenProps> = ({ onRetry }) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  return (
    <div className="offline-screen">
      <div className="offline-content">
        <div className="offline-icon">📡</div>
        <h2 className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
          {t('app.offline')}
        </h2>
        <p className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
          {t('app.reconnecting')}
        </p>
        <button onClick={onRetry} className={`retry-button ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
          {t('app.retry')}
        </button>
      </div>
    </div>
  );
};

export default OfflineScreen;

