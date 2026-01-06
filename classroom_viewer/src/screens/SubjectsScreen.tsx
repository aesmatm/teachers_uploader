import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useData } from '../hooks/useData';
import { getSubjectIcon } from '../utils/iconHelpers';
import { ChevronLeft, ChevronRight } from 'lucide-react';
// Force reload
import './SubjectsScreen.css';

interface Subject {
  id: number;
  code: string;
  name_en: string;
  name_ar: string;
  files_count: number;
}

interface LocationState {
  gradeNameEn?: string;
  gradeNameAr?: string;
}

const SubjectsScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();
  const { gradeId } = useParams<{ gradeId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const state = location.state as LocationState;
  const [searchTerm, setSearchTerm] = useState('');

  // Get selected file type from URL or default to 'all'
  const selectedFileType = searchParams.get('file_type') || 'all';

  const { data: subjects, loading } = useData<Subject[]>(
    `/grades/${gradeId}/subjects`,
    {},
    { cache: true }
  );

  // Ensure subjects is an array to prevent crashes
  const subjectsList = (Array.isArray(subjects) ? subjects : (subjects as any)?.data || []) as Subject[];

  const filteredSubjects = subjectsList.filter((subject) => {
    const search = searchTerm.toLowerCase();
    return (
      subject.name_en.toLowerCase().includes(search) ||
      subject.name_ar.includes(search) ||
      subject.code.toLowerCase().includes(search)
    );
  });

  const handleFileTypeChange = (type: string) => {
    setSearchParams(prev => {
      if (type === 'all') {
        prev.delete('file_type');
      } else {
        prev.set('file_type', type);
      }
      return prev;
    });
  };

  const handleSubjectClick = (subject: Subject) => {
    const ft = selectedFileType !== 'all' ? `?file_type=${selectedFileType}` : '';
    const query = ft ? `${ft}&grade_id=${gradeId}` : `?grade_id=${gradeId}`;

    navigate(`/subjects/${subject.id}/teachers${query}`, {
      state: {
        gradeNameEn: state?.gradeNameEn,
        gradeNameAr: state?.gradeNameAr,
        subjectNameEn: subject.name_en,
        subjectNameAr: subject.name_ar
      }
    });
  };

  const fileTypes = [
    { key: 'all', label: t('files.all') },
    { key: 'pdf', label: t('files.pdf') },
    { key: 'video', label: t('files.video') },
    { key: 'image', label: t('files.image') },
    { key: 'worksheet', label: t('files.worksheet') },
    { key: 'exam', label: t('files.exam') },
  ];

  if (loading && !subjectsList.length) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="subjects-screen">
      <div className="screen-header">
        <button
          onClick={() => navigate('/')}
          className={`back-button ${isArabic ? 'align-left' : 'align-right'}`}
          aria-label={t('files.back')}
          title={t('files.back')}
        >
          {isArabic ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          <span className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
            {t('files.back')}
          </span>
        </button>
        <h2 className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
          {state
            ? (isArabic ? state.gradeNameAr : state.gradeNameEn)
            : t('subjects.title')}
        </h2>
      </div>
      <div className="file-type-tabs">
        {fileTypes.map((type) => (
          <button
            key={type.key}
            onClick={() => handleFileTypeChange(type.key)}
            className={`file-type-tab ${selectedFileType === type.key ? 'active' : ''}`}
          >
            {type.label}
          </button>
        ))}
      </div>
      <div className="search-bar">
        <input
          type="text"
          placeholder={t('subjects.search')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>
      <div className="subjects-grid">
        {filteredSubjects.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem' }}>
            <p className={i18n.language === 'ar' ? 'font-cairo' : ''} style={{ fontFamily: i18n.language === 'ar' ? 'Cairo, sans-serif' : undefined }}>
              {t('subjects.noSubjects', 'No subjects found')}
            </p>
          </div>
        ) : (
          filteredSubjects.map((subject) => (
            <div
              key={subject.id}
              className="subject-card"
              onClick={() => handleSubjectClick(subject)}
            >
              <div className="subject-icon">
                {getSubjectIcon(i18n.language === 'ar' ? subject.name_ar : subject.name_en, 64, '#FF8A00')}
              </div>
              <h3 className={`subject-name ${i18n.language === 'ar' ? 'font-cairo' : ''}`} style={{ fontFamily: i18n.language === 'ar' ? 'Cairo, sans-serif' : undefined }}>
                {i18n.language === 'ar' ? subject.name_ar : subject.name_en}
              </h3>
              <div className="subject-stats">
                <span>{t('subjects.filesCount', { count: subject.files_count })}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SubjectsScreen;
