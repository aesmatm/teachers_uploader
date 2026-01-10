import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { filesApi, profileApi } from '../services/api';
import SchoolLogo from '../components/SchoolLogo';
import LanguageToggle from '../components/LanguageToggle';
import { motion, AnimatePresence } from 'framer-motion';

const ProfileScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { teacher, logout, updateTeacher } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profileData, setProfileData] = useState({
    subjects: [] as string[],
    grades: [] as string[],
    filesCount: 0,
    lastActivity: null as string | null,
  });
  const [loading, setLoading] = useState(true);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getApiErrorMessage = useCallback(
    (err: unknown): string => {
      if (typeof err === 'object' && err !== null) {
        const response = (err as { response?: { data?: { message?: unknown } } }).response;
        const message = response?.data?.message;
        if (typeof message === 'string' && message.trim().length > 0) {
          return message;
        }
      }

      return t('common.error');
    },
    [t]
  );

  const loadProfileData = useCallback(async () => {
    if (!teacher) return;

    try {
      const stats = await filesApi.getTeacherStats(teacher.id);
      const subjects = (stats.subjects || []).map((s) => (isArabic ? s.name_ar : s.name_en));
      const grades = (stats.grades || []).map((g) => (isArabic ? g.name_ar : g.name_en));

      setProfileData({
        subjects,
        grades,
        filesCount: stats.files_count || 0,
        lastActivity: stats.last_activity_at ?? null,
      });
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  }, [teacher, isArabic]);

  useEffect(() => {
    if (teacher) {
      loadProfileData();
    }
  }, [teacher, loadProfileData]);

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString(isArabic ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Generate avatar initials
  const getInitials = (name: string): string => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] as File | undefined;
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError(t('profile.invalidImage'));
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError(t('profile.imageTooLarge'));
      return;
    }

    setAvatarLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await profileApi.updateAvatar(file as globalThis.File);
      updateTeacher(response.teacher);
      setSuccess(t('profile.avatarUpdated'));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setAvatarLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError(t('profile.passwordsNotMatch'));
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError(t('profile.passwordTooShort'));
      return;
    }

    setPasswordLoading(true);

    try {
      await profileApi.updatePassword(
        passwordData.currentPassword,
        passwordData.newPassword,
        passwordData.confirmPassword
      );
      setSuccess(t('profile.passwordUpdated'));
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setTimeout(() => {
        setPasswordModalOpen(false);
        setSuccess('');
      }, 2000);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setPasswordLoading(false);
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
              <button
                onClick={logout}
                className={`px-4 py-2 text-sm text-gray-700 hover:text-school-dark-green transition-colors ${isArabic ? 'font-cairo' : ''}`}
                style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
              >
                {t('common.logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          {/* Profile Header Section */}
          <div className="bg-gradient-to-r from-school-dark-green via-school-green to-school-green p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              {/* Teacher Avatar */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="relative group"
              >
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-white flex items-center justify-center shadow-xl border-4 border-white overflow-hidden">
                  {teacher?.avatar ? (
                    <img
                      src={teacher.avatar}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-school-orange to-orange-600 flex items-center justify-center">
                      <span className={`text-4xl md:text-5xl font-bold text-white ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {getInitials(teacher?.name_en || teacher?.name_ar || 'TE')}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarLoading}
                  className="absolute bottom-0 right-0 w-10 h-10 bg-school-orange rounded-full border-4 border-white flex items-center justify-center hover:bg-orange-600 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {avatarLoading ? (
                    <svg className="animate-spin w-5 h-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </motion.div>

              {/* Teacher Info */}
              <div className="flex-1 text-center md:text-left">
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className={`text-3xl md:text-4xl font-bold text-white mb-2 ${isArabic ? 'font-cairo' : ''}`}
                  style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                >
                  {teacher?.name_en}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className={`text-xl md:text-2xl text-white/90 mb-4 ${isArabic ? 'font-cairo' : ''}`}
                  style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                >
                  {teacher?.name_ar}
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-col md:flex-row items-center md:items-start gap-2 md:gap-4"
                >
                  <div className="flex items-center gap-2 text-white/90">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {teacher?.email}
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Main Info */}
              <div className="lg:col-span-2 space-y-6">
                {/* About Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-gradient-to-br from-school-gray to-white rounded-xl p-6 border-l-4 border-school-green"
                >
                  <h2 className={`text-2xl font-bold text-school-dark-green mb-4 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {t('profile.about')}
                  </h2>
                  <p className={`text-gray-700 leading-relaxed ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {t('profile.aboutDescription')}
                  </p>
                </motion.div>

                {/* Subjects Taught */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-school-green/10 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-school-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h3 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.subjectsTaught')}
                    </h3>
                  </div>
                  {profileData.subjects.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {profileData.subjects.map((subject, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.4 + index * 0.05 }}
                          className="px-4 py-2 bg-gradient-to-r from-school-green to-school-green/80 text-white rounded-full text-sm font-medium shadow-sm"
                        >
                          {subject}
                        </motion.span>
                      ))}
                    </div>
                  ) : (
                    <p className={`text-gray-500 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.noSubjects')}
                    </p>
                  )}
                </motion.div>

                {/* Grades Taught */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-school-orange/10 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-school-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.gradesTaught')}
                    </h3>
                  </div>
                  {profileData.grades.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {profileData.grades.map((grade, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 + index * 0.05 }}
                          className="px-4 py-2 bg-gradient-to-r from-school-orange to-orange-600 text-white rounded-full text-sm font-medium shadow-sm"
                        >
                          {grade}
                        </motion.span>
                      ))}
                    </div>
                  ) : (
                    <p className={`text-gray-500 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.noGrades')}
                    </p>
                  )}
                </motion.div>
              </div>

              {/* Right Column - Stats & Activity */}
              <div className="space-y-6">
                {/* Statistics Card */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-gradient-to-br from-school-dark-green to-school-green rounded-xl p-6 text-white shadow-lg"
                >
                  <h3 className={`text-xl font-bold mb-6 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {t('profile.statistics')}
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {t('profile.totalFiles')}
                      </span>
                      <span className={`text-2xl font-bold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {profileData.filesCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {t('profile.subjectsCount')}
                      </span>
                      <span className={`text-2xl font-bold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {profileData.subjects.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {t('profile.gradesCount')}
                      </span>
                      <span className={`text-2xl font-bold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {profileData.grades.length}
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Last Activity */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-school-green/10 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-school-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.lastActivity')}
                    </h3>
                  </div>
                  <p className={`text-lg text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {formatDate(profileData.lastActivity)}
                  </p>
                </motion.div>

                {/* Change Password Button */}
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  onClick={() => setPasswordModalOpen(true)}
                  className="w-full bg-gradient-to-r from-school-orange to-orange-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-orange-600 hover:to-school-orange transition-all shadow-lg"
                >
                  {t('profile.changePassword')}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Error/Success Messages */}
        <AnimatePresence>
          {(error || success) && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg ${error ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'
                }`}
            >
              <div className="flex items-center gap-2">
                {error ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
                <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {error || success}
                </span>
                <button
                  onClick={() => { setError(''); setSuccess(''); }}
                  className="ml-2 text-current hover:opacity-70"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Password Change Modal */}
        <AnimatePresence>
          {passwordModalOpen && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className={`text-2xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {t('profile.changePassword')}
                  </h2>
                  <button
                    onClick={() => {
                      setPasswordModalOpen(false);
                      setError('');
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.currentPassword')}
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-green focus:border-school-green"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.newPassword')}
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-green focus:border-school-green"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('profile.confirmPassword')}
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-green focus:border-school-green"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordModalOpen(false);
                        setError('');
                        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      }}
                      className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-school-orange to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-school-orange transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {passwordLoading ? t('common.loading') : t('profile.updatePassword')}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default ProfileScreen;
