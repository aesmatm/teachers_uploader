import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { gradesApi, filesApi, Grade, Subject } from '../services/api';
import SchoolLogo from '../components/SchoolLogo';
import LanguageToggle from '../components/LanguageToggle';
import AnimatedButton from '../components/AnimatedButton';
import { motion, AnimatePresence } from 'framer-motion';

const UploadScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<number | ''>('');
  const [selectedSubject, setSelectedSubject] = useState<number | ''>('');
  const [file, setFile] = useState<globalThis.File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    loadGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedGrade) {
      loadSubjects(selectedGrade);
      setSelectedSubject('');
    } else {
      setSubjects([]);
      setSelectedSubject('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGrade]);

  const loadGrades = async () => {
    try {
      const data = await gradesApi.getAll();
      setGrades(data);
    } catch (err) {
      setError(t('common.error'));
    }
  };

  const loadSubjects = async (gradeId: number) => {
    try {
      setSubjects([]);
      setError('');
      const data = await gradesApi.getSubjects(gradeId);
      setSubjects(data);
      if (data.length === 0) {
        setError(t('upload.noSubjectsAvailable'));
      }
    } catch (err) {
      setError(t('common.error'));
      setSubjects([]);
    }
  };

  // Detect file type based on extension
  const detectFileType = (fileName: string): 'pdf' | 'video' | 'image' | 'exam' | 'worksheet' | 'presentation' | 'document' => {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'mp4':
      case 'avi':
      case 'mov':
      case 'wmv':
      case 'flv':
      case 'webm':
      case 'mkv':
        return 'video';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'bmp':
        return 'image';
      case 'pptx':
      case 'ppt':
        return 'presentation';
      case 'docx':
      case 'doc':
        return 'document';
      case 'xlsx':
      case 'xls':
        return 'worksheet';
      default:
        return 'worksheet';
    }
  };

  const onDrop = useCallback((acceptedFiles: globalThis.File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'video/*': ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm', '.mkv'],
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.bmp'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxSize: 200 * 1024 * 1024, // 200MB
    multiple: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setUploadProgress(0);

    if (!selectedGrade) {
      setError(t('upload.noGrade'));
      return;
    }
    if (!selectedSubject) {
      setError(t('upload.noSubject'));
      return;
    }
    if (!file) {
      setError(t('upload.noFile'));
      return;
    }

    setLoading(true);
    setUploadProgress(30);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('grade_id', selectedGrade.toString());
      formData.append('subject_id', selectedSubject.toString());
      // Don't send file_type, let backend detect it automatically

      setUploadProgress(60);
      await filesApi.upload(formData);
      setUploadProgress(100);
      setSuccess(true);

      setTimeout(() => {
        navigate('/my-files');
      }, 1500);
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      
      // Check if it's an access error
      if (errorMessage && (
        errorMessage.includes('do not have access') || 
        errorMessage.includes('ليس لديك صلاحية')
      )) {
        setError(t('upload.noAccess'));
      } else {
        setError(errorMessage || t('common.error'));
      }
      
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const canUpload = selectedGrade && selectedSubject && file && !loading;

  return (
    <div className="min-h-screen bg-school-gray">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <SchoolLogo />
            <div className="flex items-center gap-4">
              <LanguageToggle />
              <AnimatedButton
                onClick={() => navigate('/dashboard')}
                variant="outline"
                size="sm"
              >
                {t('common.back')}
              </AnimatedButton>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-school-dark-green mb-2">{t('upload.title')}</h1>
          <p className="text-gray-600">{t('upload.description')}</p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg"
              >
                {error}
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg"
              >
                {t('upload.success')}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Grade Selection - Visual Cards */}
          <div>
            <label className="block text-sm font-medium text-school-dark-green mb-3">
              {t('upload.selectGrade')}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {grades.map((grade) => (
                <motion.button
                  key={grade.id}
                  type="button"
                  onClick={() => setSelectedGrade(grade.id)}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 relative overflow-hidden group ${
                    selectedGrade === grade.id
                      ? 'border-school-green bg-gradient-to-br from-school-green/20 to-school-green/5 text-school-dark-green shadow-md'
                      : 'border-gray-200 bg-white hover:border-school-green/50 hover:shadow-sm'
                  }`}
                >
                  {selectedGrade === grade.id && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-school-green/10 to-transparent"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2 }}
                    />
                  )}
                  <div className="relative z-10">
                    <div className="font-bold text-lg">{grade.name_en}</div>
                    <div className="text-sm text-gray-600 mt-1">{grade.name_ar}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Subject Selection - Visual Cards */}
          {selectedGrade && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className="block text-sm font-medium text-school-dark-green mb-3">
                {t('upload.selectSubject')}
              </label>
              {subjects.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {subjects.map((subject) => (
                    <motion.button
                      key={subject.id}
                      type="button"
                      onClick={() => setSelectedSubject(subject.id)}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 relative overflow-hidden group ${
                        selectedSubject === subject.id
                          ? 'border-school-green bg-gradient-to-br from-school-green/20 to-school-green/5 text-school-dark-green shadow-md'
                          : 'border-gray-200 bg-white hover:border-school-green/50 hover:shadow-sm'
                      }`}
                    >
                      {selectedSubject === subject.id && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-school-green/10 to-transparent"
                          initial={{ x: '-100%' }}
                          animate={{ x: '100%' }}
                          transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2 }}
                        />
                      )}
                      <div className="relative z-10">
                        <div className="font-bold text-lg">{subject.name_en}</div>
                        <div className="text-sm text-gray-600 mt-1">{subject.name_ar}</div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <p className={`text-gray-500 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                  {t('upload.loadingSubjects')}
                </p>
              )}
            </motion.div>
          )}

          {/* Drag & Drop Zone */}
          {selectedSubject && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              <label className="block text-sm font-medium text-school-dark-green mb-3">
                {t('upload.selectFile')}
              </label>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-school-orange bg-school-orange/5'
                    : 'border-gray-300 hover:border-school-green'
                } ${file ? 'border-school-green bg-school-green/5' : ''}`}
              >
                <input {...getInputProps()} />
                {file ? (
                  <div className="space-y-2">
                    <svg className="w-16 h-16 mx-auto text-school-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-school-dark-green font-medium">{file.name}</p>
                    <p className="text-sm text-gray-600">
                      {(file.size / 1024 / 1024).toFixed(2)} MB • {t(`fileTypes.${detectFileType(file.name)}`)}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="text-sm text-red-600 hover:text-red-800 mt-2"
                    >
                      {t('upload.removeFile')}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className={`text-school-dark-green font-medium ${isArabic ? 'font-cairo' : ''}`}>
                      {isDragActive ? t('upload.dropFileHere') : t('upload.dragDropOrClick')}
                    </p>
                    <p className={`text-sm text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('upload.maxSize')}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Upload Progress */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-school-orange h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          )}

          {/* Submit Button */}
          <AnimatedButton
            type="submit"
            disabled={!canUpload}
            isLoading={loading}
            variant="primary"
            fullWidth
            size="lg"
            glow={!!canUpload}
            icon={
              canUpload && !loading ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              ) : undefined
            }
          >
            {loading ? t('common.loading') : t('upload.submit')}
          </AnimatedButton>
        </form>
      </main>
    </div>
  );
};

export default UploadScreen;
