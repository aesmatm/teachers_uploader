import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useData } from '../hooks/useData';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import './SubjectsScreen.css'; // We can reuse the same styles

interface Teacher {
  id: number;
  name_en: string;
  name_ar: string;
  files_count: number;
}

interface LocationState {
  gradeNameEn?: string;
  gradeNameAr?: string;
  subjectNameEn?: string;
  subjectNameAr?: string;
}

const TeachersScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();
  const { subjectId } = useParams<{ subjectId: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const state = location.state as LocationState;

  const gradeId = searchParams.get('grade_id');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: teachers, loading, error } = useData<Teacher[]>(
    `/subjects/${subjectId}/teachers`,
    { grade_id: gradeId },
    { cache: true }
  );

  const handleTeacherClick = (teacher: Teacher) => {
    // Navigate to files screen with all context
    const ft = searchParams.get('file_type') ? `&file_type=${searchParams.get('file_type')}` : '';
    navigate(`/files?subject_id=${subjectId}&grade_id=${gradeId}&teacher_id=${teacher.id}${ft}`, {
      state: {
        gradeNameEn: state?.gradeNameEn,
        gradeNameAr: state?.gradeNameAr,
        subjectNameEn: state?.subjectNameEn,
        subjectNameAr: state?.subjectNameAr,
        teacherNameEn: teacher.name_en,
        teacherNameAr: teacher.name_ar
      }
    });
  };

  const handleBack = () => {
    if (gradeId) {
      navigate(`/grades/${gradeId}/subjects`, {
        state: {
          gradeNameEn: state?.gradeNameEn,
          gradeNameAr: state?.gradeNameAr
        }
      });
    } else {
      navigate(-1);
    }
  };

  const getDisplayName = (teacher: Teacher) => {
    return isArabic ? teacher.name_ar : teacher.name_en;
  };

  if (loading) {
    return (
      <div className="subjects-screen">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('files.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="subjects-screen">
        <div className="error-message">
          <p>{t('files.error')}</p>
          <button onClick={() => window.location.reload()}>{t('error.retry')}</button>
        </div>
      </div>
    );
  }

  // Ensure teachers is an array
  const teachersList = (Array.isArray(teachers) ? teachers : (teachers as any)?.data || []) as Teacher[];

  const filteredTeachers = teachersList.filter((teacher) => {
    const search = searchTerm.toLowerCase();
    return (
      teacher.name_en.toLowerCase().includes(search) ||
      teacher.name_ar.includes(search)
    );
  });

  return (
    <div className="subjects-screen">
      <div className="screen-header">
        <button
          className={`back-button ${isArabic ? 'align-left' : 'align-right'}`}
          onClick={handleBack}
        >
          {isArabic ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
          <span className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
            {t('files.back')}
          </span>
        </button>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <h2 className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined, margin: 0 }}>
            {isArabic ? state?.subjectNameAr : state?.subjectNameEn}
          </h2>
          <span className="subtitle" style={{ fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.8)', fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
            {isArabic ? state?.gradeNameAr : state?.gradeNameEn}
          </span>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder={t('teachers.search', 'Search...')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="subjects-grid">
        {filteredTeachers.map((teacher) => (
          <div
            key={teacher.id}
            className="subject-card"
            onClick={() => handleTeacherClick(teacher)}
          >
            <div className="subject-icon">
              <User size={64} color="#FF8A00" strokeWidth={2} />
            </div>
            <h3 className={`subject-name ${isArabic ? 'font-cairo' : ''}`} style={isArabic ? { fontFamily: 'Cairo, sans-serif' } : undefined}>
              {getDisplayName(teacher)}
            </h3>
            <div className="subject-stats">
              <span>{t('subjects.filesCount', { count: teacher.files_count })}</span>
            </div>
          </div>
        ))}

        {filteredTeachers.length === 0 && (
          <div className="no-data">
            <p>{t('files.noFiles')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeachersScreen;
