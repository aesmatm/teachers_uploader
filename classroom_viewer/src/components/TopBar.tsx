import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import logoImage from '@/assets/logo.png';
import './TopBar.css';

interface TopBarProps {
  showLoading?: boolean;
}

const TopBar: React.FC<TopBarProps> = memo(() => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <div className="top-bar">
      <div className="logo-section">
        <img 
          src={logoImage} 
          alt="School Logo" 
          className="school-logo"
        />
        <div className="school-name-section">
          <h2 className={`school-name-ar ${i18n.language === 'ar' ? 'font-cairo' : ''}`} style={{ fontFamily: i18n.language === 'ar' ? 'Cairo, sans-serif' : undefined }}>
            {t('login.schoolName')}
          </h2>
          <p className="school-name-en">{t('login.schoolNameEn')}</p>
        </div>
      </div>
      <div className="top-bar-right">
        <h1 className={`app-title ${i18n.language === 'ar' ? 'font-cairo' : ''}`} style={{ fontFamily: i18n.language === 'ar' ? 'Cairo, sans-serif' : undefined }}>
          {t('app.title')}
        </h1>
        <button
          onClick={toggleLanguage}
          className="lang-toggle"
          aria-label="Toggle Language"
        >
          {i18n.language === 'ar' ? 'EN' : 'AR'}
        </button>
      </div>
    </div>
  );
});

TopBar.displayName = 'TopBar';

export default TopBar;

