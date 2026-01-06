import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../../context/AdminAuthContext';
import LanguageToggle from '../LanguageToggle';
import logoImage from '../../pages/logo.png';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, logout, loading } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isArabic = i18n.language === 'ar';

  // Initialize sidebar state based on screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Don't render layout until admin is loaded
  if (loading) {
    return (
      <div className="min-h-screen bg-school-gray flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-school-dark-green"></div>
          <div className={`text-school-dark-green text-lg ${isArabic ? 'font-cairo' : ''}`}>
            {t('common.loading')}
          </div>
        </div>
      </div>
    );
  }

  // If admin is null, show error message instead of redirecting
  if (!admin) {
    return (
      <div className="min-h-screen bg-school-gray flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md w-full">
          <div className="text-center">
            <div className="text-6xl mb-4">🔒</div>
            <h2 className={`text-2xl font-bold text-school-dark-green mb-4 ${isArabic ? 'font-cairo' : ''}`}>
              {isArabic ? 'غير مصرح بالوصول' : 'Unauthorized Access'}
            </h2>
            <p className={`text-gray-600 mb-6 ${isArabic ? 'font-cairo' : ''}`}>
              {isArabic 
                ? 'يجب تسجيل الدخول للوصول إلى هذه الصفحة' 
                : 'You must be logged in to access this page'}
            </p>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-3 bg-school-green text-white rounded-lg hover:bg-school-dark-green transition-colors font-semibold"
            >
              {isArabic ? 'تسجيل الدخول' : 'Go to Login'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { path: '/admin/dashboard', label: 'admin.dashboard.title', icon: '📊' },
    { path: '/admin/users', label: 'admin.users.title', icon: '👥' },
    { path: '/admin/roles', label: 'admin.roles.title', icon: '🔐' },
    { path: '/admin/permissions', label: 'admin.permissions.title', icon: '🔑' },
    { path: '/admin/teachers', label: 'admin.teachers', icon: '👨‍🏫' },
    { path: '/admin/teacher-assignments', label: 'admin.teacherAssignments', icon: '📝' },
    { path: '/admin/files', label: 'admin.files.title', icon: '📁' },
    { path: '/admin/classrooms', label: 'admin.classrooms.title', icon: '🏫' },
    { path: '/admin/audit-logs', label: 'admin.audit.title', icon: '📋' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-school-gray flex">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static h-screen w-[280px] bg-school-dark-green text-white shadow-xl z-50 transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-school-green/20 flex flex-col items-center justify-center">
            <img 
              src={logoImage} 
              alt="School Logo" 
              className="h-16 w-auto object-contain mb-3"
            />
            <div className="flex flex-col items-center text-center">
              <span 
                className={`text-white font-bold text-lg ${isArabic ? 'font-cairo' : ''}`}
                style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
              >
                {t('login.schoolName')}
              </span>
              <span className="text-white/80 text-sm font-light">
                {t('login.schoolNameEn')}
              </span>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <button
                    onClick={() => {
                      navigate(item.path);
                      // Close sidebar on mobile after navigation
                      if (window.innerWidth < 1024) {
                        setSidebarOpen(false);
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive(item.path)
                        ? 'bg-school-orange text-white shadow-lg'
                        : 'text-white/80 hover:bg-school-green/20 hover:text-white'
                    }`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className={`font-medium ${isArabic ? 'font-cairo' : ''}`}>
                      {t(item.label)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-school-green/20">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-red-600/20 hover:text-white transition-all"
            >
              <span className="text-xl">🚪</span>
              <span className={`font-medium ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.logout')}
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0 transition-all duration-300">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Toggle sidebar"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.title')}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              {/* Admin Info */}
              {admin && (
                <div className="hidden md:flex items-center gap-3">
                  <div className="text-right">
                    <p className={`text-sm font-semibold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                      {isArabic ? admin.name_ar : admin.name_en}
                    </p>
                    <p className={`text-xs text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                      {isArabic 
                        ? (admin.roles?.[0]?.name_ar || 'مدير') 
                        : (admin.roles?.[0]?.name_en || 'Admin')}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-school-green rounded-full flex items-center justify-center text-white font-bold">
                    {(isArabic ? admin.name_ar : admin.name_en || 'A').charAt(0).toUpperCase()}
                  </div>
                </div>
              )}

              <LanguageToggle />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-school-gray">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
