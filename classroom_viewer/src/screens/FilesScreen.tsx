import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useData } from '../hooks/useData';
import { getApiBaseUrlSync, getViewerTokenSync } from '../utils/config';
import { getFileIcon } from '../utils/iconHelpers';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import FileViewer from '../components/FileViewer';
import './FilesScreen.css';

interface File {
  id: number;
  file_name: string;
  file_type: string;
  file_size: number;
  local_path?: string;
  created_at: string;
  teacher: { id: number; name_en: string; name_ar: string } | null;
  grade: { id: number; code: string; name_en: string; name_ar: string } | null;
  subject: { id: number; code: string; name_en: string; name_ar: string } | null;
}

interface LocationState {
  gradeNameEn?: string;
  gradeNameAr?: string;
  subjectNameEn?: string;
  subjectNameAr?: string;
  teacherNameEn?: string;
  teacherNameAr?: string;
}

const FilesScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const state = location.state as LocationState;

  const initialTypeParam = (searchParams.get('file_type') || 'all') as string;
  const [selectedFileType, setSelectedFileType] = useState<string>(initialTypeParam);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [openingFileId, setOpeningFileId] = useState<number | null>(null);

  const subjectId = searchParams.get('subject_id');
  const gradeId = searchParams.get('grade_id');
  const teacherId = searchParams.get('teacher_id');

  const { data: files, loading } = useData<File[]>(
    '/files',
    {
      subject_id: subjectId,
      grade_id: gradeId,
      teacher_id: teacherId,
      file_type: selectedFileType !== 'all' ? selectedFileType : undefined
    },
    { cache: true }
  );

  useEffect(() => {
    setSelectedFile(null);
  }, [selectedFileType, subjectId, gradeId, teacherId]);

  useEffect(() => {
    const typeParam = (searchParams.get('file_type') || 'all') as string;
    if (typeParam !== selectedFileType) {
      setSelectedFileType(typeParam);
    }
  }, [searchParams]);

  // Ensure files is an array
  const filesList = (Array.isArray(files) ? files : (files as any)?.data || []) as File[];

  // Get names from state or first file
  const gradeName = isArabic
    ? (state?.gradeNameAr || filesList[0]?.grade?.name_ar)
    : (state?.gradeNameEn || filesList[0]?.grade?.name_en);

  const subjectName = isArabic
    ? (state?.subjectNameAr || filesList[0]?.subject?.name_ar)
    : (state?.subjectNameEn || filesList[0]?.subject?.name_en);

  const teacherName = isArabic
    ? (state?.teacherNameAr || filesList[0]?.teacher?.name_ar)
    : (state?.teacherNameEn || filesList[0]?.teacher?.name_en);

  const getEmptyMessage = () => {
    switch (selectedFileType) {
      case 'pdf':
        return t('files.noPdf');
      case 'video':
        return t('files.noVideo');
      case 'image':
        return t('files.noImage');
      case 'worksheet':
        return t('files.noWorksheet');
      case 'exam':
        return t('files.noExam');
      default:
        return t('files.noFiles');
    }
  };

  const fileTypes = [
    { key: 'all', label: t('files.all') },
    { key: 'pdf', label: t('files.pdf') },
    { key: 'video', label: t('files.video') },
    { key: 'image', label: t('files.image') },
    { key: 'worksheet', label: t('files.worksheet') },
    { key: 'exam', label: t('files.exam') },
  ];

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileStreamUrl = (fileId: number) => {
    const baseUrl = getApiBaseUrlSync();
    return `${baseUrl}/files/${fileId}/stream`;
  };

  const handleFileClick = async (file: File) => {
    const type = file.file_type.toLowerCase();
    const extension = file.file_name.split('.').pop()?.toLowerCase() || '';

    const isViewable =
      type.includes('pdf') || extension === 'pdf' ||
      type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(extension) ||
      type.includes('video') || ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'].includes(extension) ||
      type.includes('audio') || ['mp3', 'wav', 'ogg'].includes(extension);

    if (isViewable) {
      setSelectedFile(file);
    } else {
      // Direct open for other files (Word, Excel, PPT, etc)
      // Check if electronAPI is available
      const electronAPI = (window as any).electronAPI;
      if (!electronAPI) {
        console.error('Electron API is missing on window object');
        console.log('Window keys:', Object.keys(window));
      }

      if (electronAPI?.downloadAndOpen) {
        setOpeningFileId(file.id);
        try {
          const streamUrl = getFileStreamUrl(file.id);
          const token = getViewerTokenSync();
          await (window as any).electronAPI.downloadAndOpen(streamUrl, file.file_name, file.local_path, token || undefined);
        } catch (error) {
          console.error('Error opening file:', error);
        } finally {
          setOpeningFileId(null);
        }
      } else {
        console.warn('Cannot open file: Electron API missing');
      }
    }
  };

  if (loading && !filesList.length) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="files-screen">
      <div className="screen-header">
        <button
          onClick={() => {
            if (subjectId && gradeId) {
              navigate(`/subjects/${subjectId}/teachers?grade_id=${gradeId}`, {
                state: {
                  gradeNameEn: state?.gradeNameEn,
                  gradeNameAr: state?.gradeNameAr,
                  subjectNameEn: state?.subjectNameEn,
                  subjectNameAr: state?.subjectNameAr
                }
              });
            } else if (gradeId) {
              navigate(`/grades/${gradeId}/subjects`);
            } else {
              navigate('/');
            }
          }}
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
          {gradeName && subjectName && teacherName ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: isArabic ? 'flex-end' : 'flex-start', gap: '0.25rem' }}>
              <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{subjectName}</span>
              <span style={{ fontSize: '0.9rem', color: '#666', fontWeight: 'normal' }}>
                {gradeName} {isArabic ? '-' : '-'} {teacherName}
              </span>
            </div>
          ) : (
            t('files.title')
          )}
        </h2>
      </div>

      <div className="file-type-tabs">
        {fileTypes.map((type) => (
          <button
            key={type.key}
            onClick={() => setSelectedFileType(type.key)}
            className={`file-type-tab ${selectedFileType === type.key ? 'active' : ''}`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {filesList.length === 0 ? (
        <div className="empty-state">
          <p className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
            {getEmptyMessage()}
          </p>
        </div>
      ) : (
        <div className="files-list">
          {filesList.map((file) => (
            <div
              key={file.id}
              className={`file-item ${openingFileId === file.id ? 'opacity-50 pointer-events-none relative' : ''}`}
              onClick={() => handleFileClick(file)}
            >
              {openingFileId === file.id && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-white/50 rounded-lg">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                </div>
              )}
              <div className="file-icon">{getFileIcon(file.file_type)}</div>
              <div className="file-info">
                <h3 className={`file-name ${i18n.language === 'ar' ? 'font-cairo' : ''}`} style={{ fontFamily: i18n.language === 'ar' ? 'Cairo, sans-serif' : undefined }}>
                  {file.file_name}
                </h3>
                <div className="file-meta">
                  <span>{formatFileSize(file.file_size)}</span>
                  <span>
                    {file.created_at
                      ? new Date(file.created_at).toLocaleDateString(i18n.language)
                      : ''}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedFile && (
        <FileViewer
          file={selectedFile}
          streamUrl={getFileStreamUrl(selectedFile.id)}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </div>
  );
};

export default FilesScreen;
