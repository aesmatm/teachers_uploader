import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import LanguageToggle from '../components/LanguageToggle';
import { motion } from 'framer-motion';
import logoImage from './logo.png';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

interface AdminUserData {
  id: number;
  name_en: string;
  name_ar: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
  roles: Array<{
    id: number;
    code: string;
    name_en: string;
    name_ar: string;
  }>;
  permissions?: string[];
}

interface TeacherUserData {
  id: number;
  name_en: string;
  name_ar: string;
  username: string;
  email: string;
  avatar?: string | null;
}

interface UnifiedLoginResponse {
  token: string;
  user_type: 'admin' | 'teacher';
  user: AdminUserData | TeacherUserData;
}

const UnifiedLoginPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { setTeacherData } = useAuth();
  const { setAdminData } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = email.includes('@')
        ? { email, password }
        : { username: email, password };
      const response = await axios.post<UnifiedLoginResponse>(
        `${API_BASE_URL}/auth/login`,
        payload
      );

      const { token, user_type, user } = response.data;

      if (user_type === 'admin') {
        // Set admin data directly in context
        setAdminData(user as AdminUserData, token);
        navigate('/admin/dashboard', { replace: true });
      } else if (user_type === 'teacher') {
        // Set teacher data directly in context
        setTeacherData(user as TeacherUserData, token);
        navigate('/dashboard', { replace: true });
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || t('login.error'));
    } finally {
      setLoading(false);
    }
  };

  const isArabic = i18n.language === 'ar';

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden bg-gradient-to-br from-school-gray to-white">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%230F3D2E' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Book Container */}
      <div className="relative z-10 w-full max-w-6xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden"
          style={{
            boxShadow: '0 20px 60px rgba(15, 61, 46, 0.3)',
          }}
        >
          <div className="flex flex-col lg:flex-row min-h-[600px]">
            {/* Left Page - Information */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="w-full lg:w-1/2 bg-gradient-to-br from-school-dark-green via-school-green to-school-green p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden"
            >
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
              
              <div className="relative z-10">
                {/* Logo and School Name */}
                <div className="mb-8">
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="flex justify-center mb-6"
                  >
                    <img 
                      src={logoImage} 
                      alt="School Logo" 
                      className="h-24 w-auto object-contain"
                    />
                  </motion.div>
                  <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className={`text-3xl lg:text-4xl font-bold text-white text-center mb-2 ${isArabic ? 'font-cairo' : ''}`}
                    style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  >
                    {t('login.schoolName')}
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="text-xl text-white/90 text-center font-light"
                  >
                    {t('login.schoolNameEn')}
                  </motion.p>
                </div>

                {/* Welcome Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  className="mb-8"
                >
                  <h2 
                    className={`text-2xl lg:text-3xl font-bold text-white mb-3 ${isArabic ? 'font-cairo' : ''}`}
                    style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  >
                    {t('login.welcomeTitle')}
                  </h2>
                  <p 
                    className={`text-lg text-white/90 leading-relaxed ${isArabic ? 'font-cairo' : ''}`}
                    style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  >
                    {t('login.welcomeSubtitle')}
                  </p>
                </motion.div>

                {/* Features List */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.7 }}
                >
                  <h3 
                    className={`text-xl font-semibold text-white mb-4 ${isArabic ? 'font-cairo' : ''}`}
                    style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  >
                    {t('login.features.title')}
                  </h3>
                  <ul className="space-y-3">
                    {[
                      'upload',
                      'manage',
                      'organize',
                      'secure'
                    ].map((feature, index) => (
                      <motion.li
                        key={feature}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.8 + index * 0.1 }}
                        className={`flex items-center text-white/90 ${isArabic ? 'font-cairo' : ''}`}
                        style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                      >
                        <svg 
                          className="w-5 h-5 mr-3 text-school-orange flex-shrink-0" 
                          fill="currentColor" 
                          viewBox="0 0 20 20"
                        >
                          <path 
                            fillRule="evenodd" 
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                            clipRule="evenodd" 
                          />
                        </svg>
                        <span>{t(`login.features.${feature}`)}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </div>

              {/* Language Toggle at Bottom */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="relative z-10 mt-8"
              >
                <LanguageToggle />
              </motion.div>
            </motion.div>

            {/* Book Spine Divider */}
            <div className="hidden lg:block w-1 bg-gradient-to-b from-school-dark-green via-school-green to-school-dark-green relative">
              <div className="absolute inset-0 bg-white/20" />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-16 bg-school-dark-green rounded-full" />
            </div>

            {/* Right Page - Login Form */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="w-full lg:w-1/2 bg-white p-8 lg:p-12 flex flex-col justify-center relative"
            >
              {/* Page Number Decoration */}
              <div className="absolute top-4 right-4 text-school-green/20 text-sm font-bold">
                2
              </div>
              <div className="absolute top-4 left-4 text-school-green/20 text-sm font-bold">
                1
              </div>

              <div className="max-w-md mx-auto w-full">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="mb-8 text-center"
                >
                  <h2 
                    className={`text-3xl font-bold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}
                    style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  >
                    {t('login.title')}
                  </h2>
                  <div className="w-20 h-1 bg-school-orange mx-auto rounded-full" />
                  <p className={`text-sm text-gray-600 mt-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('common.forTeachersAndAdmins')}
                  </p>
                </motion.div>

                <motion.form
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg"
                    >
                      <div className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                          {error}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  <div>
                    <label 
                      htmlFor="email" 
                      className={`block text-sm font-semibold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}
                      style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                    >
                      {t('login.email')}
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-green focus:border-school-green transition-all ${isArabic ? 'font-cairo' : ''}`}
                      style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                      placeholder={isArabic ? "أدخل اسم المستخدم أو البريد الإلكتروني" : "Enter username or email"}
                    />
                  </div>

                  <div>
                    <label 
                      htmlFor="password" 
                      className={`block text-sm font-semibold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}
                      style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                    >
                      {t('login.password')}
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-green focus:border-school-green transition-all ${isArabic ? 'font-cairo' : ''}`}
                      style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                      placeholder={isArabic ? "أدخل كلمة المرور" : "Enter your password"}
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={!loading ? { scale: 1.02 } : {}}
                    whileTap={!loading ? { scale: 0.98 } : {}}
                    className={`w-full py-4 px-6 rounded-lg text-white font-bold text-lg bg-gradient-to-r from-school-orange to-orange-600 hover:from-orange-600 hover:to-school-orange focus:outline-none focus:ring-2 focus:ring-school-orange focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg ${isArabic ? 'font-cairo' : ''}`}
                    style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {t('common.loading')}
                      </span>
                    ) : (
                      t('login.submit')
                    )}
                  </motion.button>
                </motion.form>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default UnifiedLoginPage;

