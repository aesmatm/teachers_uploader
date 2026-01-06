import React from 'react';
import { useTranslation } from 'react-i18next';
import logoImage from '../pages/logo.png';

interface SchoolLogoProps {
  className?: string;
  showName?: boolean;
}

const SchoolLogo: React.FC<SchoolLogoProps> = ({ className = '', showName = true }) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img 
        src={logoImage} 
        alt="School Logo" 
        className="h-12 w-auto object-contain"
      />
      {showName && (
        <div className="flex flex-col">
          <span 
            className={`text-school-dark-green font-bold text-lg ${isArabic ? 'font-cairo' : ''}`}
            style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
          >
            {t('login.schoolName')}
          </span>
          <span className="text-school-green text-sm font-light">
            {t('login.schoolNameEn')}
          </span>
        </div>
      )}
    </div>
  );
};

export default SchoolLogo;

