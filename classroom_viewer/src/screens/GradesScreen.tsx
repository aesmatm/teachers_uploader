import React, { useState, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useData } from '../hooks/useData';
import { getGradeIcon } from '../utils/iconHelpers';
import './GradesScreen.css';

interface Grade {
  id: number;
  code: string;
  name_en: string;
  name_ar: string;
  files_count: number;
}

const GradesScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: grades, loading } = useData<Grade[]>('/grades', {}, { cache: true });

  // Ensure grades is an array
  const gradesList = (Array.isArray(grades) ? grades : (grades as any)?.data || []) as Grade[];

  const filteredGrades = gradesList.filter((grade) => {
    const search = searchTerm.toLowerCase();
    return (
      grade.name_en.toLowerCase().includes(search) ||
      grade.name_ar.includes(search) ||
      grade.code.toLowerCase().includes(search)
    );
  });

  const handleGradeClick = (grade: Grade) => {
    navigate(`/grades/${grade.id}/subjects`, {
      state: {
        gradeNameEn: grade.name_en,
        gradeNameAr: grade.name_ar
      }
    });
  };

  if (loading && !gradesList.length) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="grades-screen">
      <div className="screen-header">
        {/* Root screen - no back button needed */}
        <h2 className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
          {t('grades.title')}
        </h2>
      </div>
      <div className="search-bar">
        <input
          type="text"
          placeholder={t('grades.search', 'Search grades...')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>
      <div className="grades-grid">
        {filteredGrades.map((grade) => (
          <div
            key={grade.id}
            className="grade-card"
            onClick={() => handleGradeClick(grade)}
          >
            <div className="grade-icon">
              {getGradeIcon(i18n.language === 'ar' ? grade.name_ar : grade.name_en, 64, '#FF8A00')}
            </div>
            <h3 className="grade-code">{grade.code}</h3>
            <p className={`grade-name ${i18n.language === 'ar' ? 'font-cairo' : ''}`} style={{ fontFamily: i18n.language === 'ar' ? 'Cairo, sans-serif' : undefined }}>
              {i18n.language === 'ar' ? grade.name_ar : grade.name_en}
            </p>
            <div className="grade-stats">
              <span>{t('grades.filesCount', { count: grade.files_count })}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(GradesScreen);
