import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { filesApi } from '../services/api';
import SchoolLogo from '../components/SchoolLogo';
import LanguageToggle from '../components/LanguageToggle';
import AnimatedButton from '../components/AnimatedButton';
import { motion } from 'framer-motion';

const DashboardScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { teacher, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    subjectsCount: 0,
    gradesCount: 0,
    filesCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    if (!teacher) return;

    try {
      // Get files to count
      const files = await filesApi.getTeacherFiles(teacher.id);
      
      // Get unique subjects and grades from files
      const uniqueSubjects = new Set(files.map(f => f.subject_id));
      const uniqueGrades = new Set(files.map(f => f.grade_id));

      setStats({
        subjectsCount: uniqueSubjects.size || 0,
        gradesCount: uniqueGrades.size || 0,
        filesCount: files.length,
      });
    } catch (err) {
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (teacher) {
      loadStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacher]);

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const statCardVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.1,
        type: 'spring',
        stiffness: 100,
      },
    }),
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
              <AnimatedButton
                onClick={logout}
                variant="outline"
                size="sm"
              >
                {t('common.logout')}
              </AnimatedButton>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-school-dark-green mb-2">
            {t('dashboard.welcome', { name: teacher?.name_en || teacher?.name_ar })}
          </h1>
          <p className="text-gray-600">{t('dashboard.subtitle')}</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            custom={0}
            variants={statCardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-white to-school-gray rounded-xl shadow-md p-6 border-l-4 border-school-green card-hover relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-school-green/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className={`text-sm text-gray-600 mb-1 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('dashboard.subjectsTaught')}
                </p>
                <motion.p 
                  className={`text-4xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}
                  style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                >
                  {stats.subjectsCount}
                </motion.p>
              </div>
              <motion.div 
                className="w-14 h-14 bg-gradient-to-br from-school-green to-school-green/80 rounded-xl flex items-center justify-center shadow-lg"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            custom={1}
            variants={statCardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-white to-school-gray rounded-xl shadow-md p-6 border-l-4 border-school-green card-hover relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-school-green/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className={`text-sm text-gray-600 mb-1 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('dashboard.gradesTaught')}
                </p>
                <motion.p 
                  className={`text-4xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}
                  style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: 'spring' }}
                >
                  {stats.gradesCount}
                </motion.p>
              </div>
              <motion.div 
                className="w-14 h-14 bg-gradient-to-br from-school-green to-school-green/80 rounded-xl flex items-center justify-center shadow-lg"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            custom={2}
            variants={statCardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-white to-school-gray rounded-xl shadow-md p-6 border-l-4 border-school-green card-hover relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-school-green/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className={`text-sm text-gray-600 mb-1 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('dashboard.totalFiles')}
                </p>
                <motion.p 
                  className={`text-4xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}
                  style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring' }}
                >
                  {stats.filesCount}
                </motion.p>
              </div>
              <motion.div 
                className="w-14 h-14 bg-gradient-to-br from-school-green to-school-green/80 rounded-xl flex items-center justify-center shadow-lg"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="bg-gradient-to-br from-white to-school-gray rounded-xl shadow-md p-6 card-hover relative overflow-hidden group cursor-pointer"
            onClick={() => navigate('/upload')}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-school-orange/0 to-school-orange/0 group-hover:from-school-orange/5 group-hover:to-transparent transition-all duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <motion.div 
                  className="w-14 h-14 bg-gradient-to-br from-school-orange to-orange-600 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </motion.div>
                <h3 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('upload.title')}
                </h3>
              </div>
              <p className={`text-gray-600 text-sm mb-6 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t('dashboard.uploadDescription')}
              </p>
              <AnimatedButton
                variant="primary"
                fullWidth
                glow
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                }
              >
                {t('dashboard.uploadNow')}
              </AnimatedButton>
            </div>
          </motion.div>

          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="bg-gradient-to-br from-white to-school-gray rounded-xl shadow-md p-6 card-hover relative overflow-hidden group cursor-pointer"
            onClick={() => navigate('/my-files')}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-school-green/0 to-school-green/0 group-hover:from-school-green/5 group-hover:to-transparent transition-all duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <motion.div 
                  className="w-14 h-14 bg-gradient-to-br from-school-green to-school-green/80 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </motion.div>
                <h3 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('myFiles.title')}
                </h3>
              </div>
              <p className={`text-gray-600 text-sm mb-6 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t('dashboard.filesDescription')}
              </p>
              <AnimatedButton
                variant="secondary"
                fullWidth
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                }
              >
                {t('dashboard.viewFiles')}
              </AnimatedButton>
            </div>
          </motion.div>

          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="bg-gradient-to-br from-white to-school-gray rounded-xl shadow-md p-6 card-hover relative overflow-hidden group cursor-pointer"
            onClick={() => navigate('/profile')}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-school-green/0 to-school-green/0 group-hover:from-school-green/5 group-hover:to-transparent transition-all duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <motion.div 
                  className="w-14 h-14 bg-gradient-to-br from-school-green to-school-green/80 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </motion.div>
                <h3 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('profile.title')}
                </h3>
              </div>
              <p className={`text-gray-600 text-sm mb-6 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t('dashboard.profileDescription')}
              </p>
              <AnimatedButton
                variant="secondary"
                fullWidth
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                }
              >
                {t('dashboard.viewProfile')}
              </AnimatedButton>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default DashboardScreen;

