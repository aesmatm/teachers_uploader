import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import LanguageToggle from './LanguageToggle';

const Navigation: React.FC = () => {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <nav className="bg-white dark:bg-gray-800 shadow mb-6">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex space-x-4 rtl:space-x-reverse">
            <Link
              to="/upload"
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                location.pathname === '/upload'
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              {t('upload.title')}
            </Link>
            <Link
              to="/my-files"
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                location.pathname === '/my-files'
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              {t('myFiles.title')}
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <LanguageToggle />
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
            >
              {t('common.logout')}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

