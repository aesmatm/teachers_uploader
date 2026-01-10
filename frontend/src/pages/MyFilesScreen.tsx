import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { filesApi, File } from '../services/api';
import SchoolLogo from '../components/SchoolLogo';
import LanguageToggle from '../components/LanguageToggle';
import AnimatedButton from '../components/AnimatedButton';
import FileViewerModal from '../components/FileViewerModal';
import { motion, AnimatePresence } from 'framer-motion';

type ViewMode = 'grid-large' | 'grid-small' | 'list';

const MyFilesScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { teacher } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [filteredFiles, setFilteredFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid-large');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const loadFiles = useCallback(async (pageToLoad: number, append: boolean) => {
    if (!teacher) return;

    if (!append) {
      setLoading(true);
    }
    try {
      const gradeId = searchParams.get('grade_id');
      const subjectId = searchParams.get('subject_id');

      const response = await filesApi.getTeacherFilesPage(teacher.id, {
        page: pageToLoad,
        per_page: 30,
        grade_id: gradeId || undefined,
        subject_id: subjectId || undefined,
      });

      setPage(response.meta.current_page);
      setLastPage(response.meta.last_page);
      setTotal(response.meta.total);

      setFilteredFiles((prev) => (append ? [...prev, ...response.data] : response.data));
    } catch (err) {
      setError(t('common.error'));
    } finally {
      if (!append) {
        setLoading(false);
      }
    }
  }, [teacher, t, searchParams]);

  useEffect(() => {
    if (teacher) {
      loadFiles(1, false);
    }
  }, [teacher, loadFiles]);

  const handleDelete = async (fileId: number) => {
    try {
      await filesApi.delete(fileId);
      setFilteredFiles((prev) => prev.filter((f) => f.id !== fileId));
      setDeleteConfirm(null);
    } catch (err) {
      setError(t('common.error'));
      setDeleteConfirm(null);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString(isArabic ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getFileViewUrl = (file: File): string => {
    const token = localStorage.getItem('auth_token');
    const baseUrl = import.meta.env.VITE_API_URL || '/api';
    return `${baseUrl}/files/${file.id}/view?token=${token}`;
  };

  const getFileDownloadUrl = (file: File): string => {
    const token = localStorage.getItem('auth_token');
    const baseUrl = import.meta.env.VITE_API_URL || '/api';
    return `${baseUrl}/files/${file.id}/download?token=${token}`;
  };

  const renderFilePreview = (file: File) => {
    const viewUrl = getFileViewUrl(file);

    switch (file.file_type) {
      case 'image':
        return (
          <div className="w-full h-full relative group">
            <img
              src={viewUrl}
              alt={file.file_name}
              className="w-full h-full object-cover rounded-lg"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden absolute inset-0 bg-school-gray rounded-lg flex items-center justify-center">
              <span className="text-4xl">🖼️</span>
            </div>
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(file);
                }}
                className="bg-white/90 text-school-dark-green px-4 py-2 rounded-lg font-semibold hover:bg-white transition-colors"
              >
                {t('myFiles.view')}
              </button>
            </div>
          </div>
        );

      case 'video':
        return (
          <div className="w-full h-full relative group">
            <video
              src={viewUrl}
              className="w-full h-full object-cover rounded-lg"
              controls={false}
              onMouseEnter={(e) => {
                (e.target as HTMLVideoElement).play();
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLVideoElement).pause();
                (e.target as HTMLVideoElement).currentTime = 0;
              }}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(file);
                }}
                className="bg-white/90 text-school-dark-green px-4 py-2 rounded-lg font-semibold hover:bg-white transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                </svg>
                {t('myFiles.play')}
              </button>
            </div>
          </div>
        );

      case 'pdf':
        return (
          <div className="w-full h-full relative group bg-school-gray rounded-lg overflow-hidden">
            <iframe
              src={`${viewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
              className="w-full h-full"
              title={file.file_name}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(file);
                }}
                className="bg-white/90 text-school-dark-green px-4 py-2 rounded-lg font-semibold hover:bg-white transition-colors"
              >
                {t('myFiles.view')}
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div className="w-full h-full bg-gradient-to-br from-school-green/10 to-school-orange/10 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <span className="text-6xl block mb-2">
                {file.file_type === 'worksheet' ? '📋' : '📄'}
              </span>
              <p className={`text-sm text-school-dark-green font-medium ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t(`fileTypes.${file.file_type}`)}
              </p>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-school-gray flex items-center justify-center">
        <div className="text-school-dark-green">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-school-gray">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20 py-2">
            <SchoolLogo showName={true} />
            <div className="flex items-center gap-4">
              <LanguageToggle />
              <button
                onClick={() => navigate('/dashboard')}
                className={`px-4 py-2 text-sm text-gray-700 hover:text-school-dark-green transition-colors ${isArabic ? 'font-cairo' : ''}`}
                style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
              >
                {t('common.back')}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className={`text-3xl font-bold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t('myFiles.title')}
              </h1>
              <p className={`text-gray-600 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {total > 0 ? `${filteredFiles.length} / ${total}` : filteredFiles.length}{' '}
                {filteredFiles.length === 1 ? t('myFiles.file') : t('myFiles.files')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* View Mode Toggle */}
              <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200">
                <motion.button
                  onClick={() => setViewMode('grid-large')}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'grid-large'
                    ? 'bg-school-green text-white shadow-md'
                    : 'text-gray-600 hover:bg-school-green/10 hover:text-school-green'
                    }`}
                  title={t('myFiles.largeGrid')}
                >
                  <motion.svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    animate={viewMode === 'grid-large' ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </motion.svg>
                </motion.button>
                <motion.button
                  onClick={() => setViewMode('grid-small')}
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'grid-small'
                    ? 'bg-school-green text-white shadow-md'
                    : 'text-gray-600 hover:bg-school-green/10 hover:text-school-green'
                    }`}
                  title={t('myFiles.smallGrid')}
                >
                  <motion.svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    animate={viewMode === 'grid-small' ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <path d="M2 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V4zM8 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1H9a1 1 0 01-1-1V4zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                  </motion.svg>
                </motion.button>
                <motion.button
                  onClick={() => setViewMode('list')}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-2 rounded-lg transition-all duration-300 ${viewMode === 'list'
                    ? 'bg-school-green text-white shadow-md'
                    : 'text-gray-600 hover:bg-school-green/10 hover:text-school-green'
                    }`}
                  title={t('myFiles.listView')}
                >
                  <motion.svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    animate={viewMode === 'list' ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </motion.svg>
                </motion.button>
              </div>
              <AnimatedButton
                onClick={() => navigate('/upload')}
                variant="primary"
                glow
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                }
              >
                {t('upload.title')}
              </AnimatedButton>
            </div>
          </div>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4"
          >
            {error}
          </motion.div>
        )}

        {filteredFiles.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-sm p-12 text-center"
          >
            <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className={`text-xl text-gray-600 mb-4 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
              {t('myFiles.empty')}
            </p>
            <AnimatedButton
              onClick={() => navigate('/upload')}
              variant="primary"
              glow
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              }
            >
              {t('upload.title')}
            </AnimatedButton>
          </motion.div>
        ) : viewMode === 'list' ? (
          // List View
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-school-gray">
                  <tr>
                    <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('myFiles.file')}
                    </th>
                    <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('myFiles.grade')}
                    </th>
                    <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('myFiles.subject')}
                    </th>
                    <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('myFiles.type')}
                    </th>
                    <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('myFiles.size')}
                    </th>
                    <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('myFiles.date')}
                    </th>
                    <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('myFiles.actions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <AnimatePresence>
                    {filteredFiles.map((file) => (
                      <motion.tr
                        key={file.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-school-gray/50 transition-colors"
                      >
                        <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{file.file_type === 'image' ? '🖼️' : file.file_type === 'video' ? '🎥' : file.file_type === 'pdf' ? '📄' : '📋'}</span>
                            <button
                              onClick={() => setSelectedFile(file)}
                              className={`text-sm font-medium text-school-dark-green hover:text-school-green hover:underline ${isArabic ? 'font-cairo' : ''}`}
                              style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                            >
                              {file.file_name}
                            </button>
                          </div>
                        </td>
                        <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          {file.grade ? (isArabic ? file.grade.name_ar : file.grade.name_en) : '-'}
                        </td>
                        <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          {file.subject ? (isArabic ? file.subject.name_ar : file.subject.name_en) : '-'}
                        </td>
                        <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          <span className={`px-2 py-1 text-xs font-medium bg-school-green/10 text-school-green rounded-full ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                            {t(`fileTypes.${file.file_type}`)}
                          </span>
                        </td>
                        <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          {formatFileSize(file.file_size)}
                        </td>
                        <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          {formatDate(file.created_at)}
                        </td>
                        <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          <div className="flex items-center gap-2">
                            <a
                              href={getFileDownloadUrl(file)}
                              download
                              className="text-school-green hover:text-school-dark-green font-medium"
                            >
                              {t('myFiles.download')}
                            </a>
                            <span className="text-gray-300">|</span>
                            <button
                              onClick={() => setDeleteConfirm(file.id)}
                              className="text-red-600 hover:text-red-800 font-medium"
                            >
                              {t('myFiles.delete')}
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          // Grid View (Large or Small)
          <div className={`grid gap-6 ${viewMode === 'grid-large'
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-2 md:grid-cols-4 lg:grid-cols-6'
            }`}>
            <AnimatePresence>
              {filteredFiles.map((file) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* File Preview */}
                  <div className={`relative bg-school-gray ${viewMode === 'grid-large' ? 'h-64' : 'h-32'
                    }`}>
                    {renderFilePreview(file)}
                  </div>

                  {/* File Info */}
                  <div className="p-4">
                    <h3 className={`font-semibold text-school-dark-green mb-2 truncate ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {file.file_name}
                    </h3>
                    <div className="space-y-1 text-xs text-gray-600 mb-3">
                      <p className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        <span className="font-medium">{t('myFiles.grade')}:</span>{' '}
                        {file.grade ? (isArabic ? file.grade.name_ar : file.grade.name_en) : '-'}
                      </p>
                      <p className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        <span className="font-medium">{t('myFiles.subject')}:</span>{' '}
                        {file.subject ? (isArabic ? file.subject.name_ar : file.subject.name_en) : '-'}
                      </p>
                      <p className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {formatFileSize(file.file_size)} • {formatDate(file.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={getFileDownloadUrl(file)}
                        download
                        className="flex-1 text-center px-3 py-2 bg-school-green text-white rounded-lg hover:bg-school-green/90 transition-colors text-sm font-medium"
                      >
                        {t('myFiles.download')}
                      </a>
                      <button
                        onClick={() => setDeleteConfirm(file.id)}
                        className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        title={t('myFiles.delete')}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {page < lastPage && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => loadFiles(page + 1, true)}
              className={`px-6 py-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-school-dark-green font-semibold ${isArabic ? 'font-cairo' : ''}`}
              style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
            >
              {t('common.loadMore') || (isArabic ? 'تحميل المزيد' : 'Load more')}
            </button>
          </div>
        )}
      </main>

      {/* File Viewer Modal */}
      <FileViewerModal
        file={selectedFile}
        onClose={() => setSelectedFile(null)}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-lg p-6 max-w-md w-full"
            >
              <h3 className={`text-lg font-semibold text-school-dark-green mb-4 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t('myFiles.deleteConfirm')}
              </h3>
              <p className={`text-gray-600 mb-6 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t('myFiles.deleteConfirmMessage')}
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  {t('common.confirm')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyFilesScreen;
