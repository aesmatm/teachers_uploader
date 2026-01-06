import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../../context/AdminAuthContext';
import SchoolLogo from '../../components/SchoolLogo';
import LanguageToggle from '../../components/LanguageToggle';
import { motion } from 'framer-motion';

const AdminLoginPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isArabic = i18n.language === 'ar';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || t('admin.login.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-school-dark-green to-school-green flex items-center justify-center px-4">
      <div className="absolute top-4 right-4">
        <LanguageToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8"
      >
        <div className="text-center mb-8">
          <SchoolLogo showName={true} />
          <h2 className={`text-2xl font-bold text-school-dark-green mt-4 ${isArabic ? 'font-cairo' : ''}`}>
            {t('admin.login.title')}
          </h2>
          <p className="text-gray-600 mt-2">{t('admin.login.subtitle')}</p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className={`block text-sm font-semibold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.login.email')}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-green focus:border-school-green"
              placeholder={t('admin.login.emailPlaceholder')}
            />
          </div>

          <div>
            <label className={`block text-sm font-semibold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.login.password')}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-green focus:border-school-green"
              placeholder={t('admin.login.passwordPlaceholder')}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-6 rounded-lg text-white font-bold bg-gradient-to-r from-school-orange to-orange-600 hover:from-orange-600 hover:to-school-orange focus:outline-none focus:ring-2 focus:ring-school-orange focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${isArabic ? 'font-cairo' : ''}`}
          >
            {loading ? t('common.loading') : t('admin.login.submit')}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLoginPage;
