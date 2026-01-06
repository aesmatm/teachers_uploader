import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminUsersApi } from '../../services/adminApi';

interface AdminUser {
  id: number;
  name_en: string;
  name_ar: string;
  email: string;
  is_active: boolean;
  roles: Array<{ id: number; name_en: string; name_ar: string }>;
}

const AdminUsersPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await adminUsersApi.getAll();
      // Handle different response structures
      const usersData = response.data?.data || response.data || [];
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error: unknown) {
      console.error('Error loading users:', error);
      const err = error as { response?: { status?: number; data?: { message?: string } } };
      if (err.response?.status === 404 || err.response?.status === 501) {
        // Endpoint not implemented yet
        setError(isArabic 
          ? 'هذه الميزة غير متاحة حالياً. يرجى المحاولة لاحقاً.' 
          : 'This feature is not available yet. Please try again later.');
        setUsers([]);
      } else if (err.response?.status === 401) {
        setError(isArabic 
          ? 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.' 
          : 'Session expired. Please login again.');
      } else if (err.response?.status === 403) {
        setError(isArabic 
          ? 'ليس لديك صلاحية للوصول إلى هذه الصفحة.' 
          : 'You do not have permission to access this page.');
      } else {
        setError(err.response?.data?.message || (isArabic ? 'حدث خطأ أثناء تحميل البيانات' : 'Error loading data'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (userId: number, isActive: boolean) => {
    try {
      await adminUsersApi.disable(userId, !isActive);
      loadUsers();
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-school-dark-green"></div>
          <div className={`text-school-dark-green text-lg ${isArabic ? 'font-cairo' : ''}`}>
            {t('common.loading')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
          {t('admin.users.title')}
        </h2>
        <button className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition">
          {t('admin.users.create')}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className={`${isArabic ? 'font-cairo' : ''}`}>{error}</span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-school-gray">
            <tr>
              <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                <span className={`font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('admin.users.nameEn')}
                </span>
              </th>
              <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                <span className={`font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('admin.users.email')}
                </span>
              </th>
              <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                <span className={`font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('admin.roles.title')}
                </span>
              </th>
              <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                <span className={`font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('admin.users.isActive')}
                </span>
              </th>
              <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                <span className={`font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {t('common.actions')}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {isArabic ? user.name_ar : user.name_en}
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{user.email}</td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <div className="flex gap-2">
                    {user.roles.map((role) => (
                      <span key={role.id} className={`px-2 py-1 bg-school-green/10 text-school-green rounded text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {isArabic ? role.name_ar : role.name_en}
                      </span>
                    ))}
                  </div>
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <span className={`px-2 py-1 rounded text-sm ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {user.is_active ? (isArabic ? 'نشط' : 'Active') : (isArabic ? 'غير نشط' : 'Inactive')}
                  </span>
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDisable(user.id, user.is_active)}
                      className={`px-3 py-1 text-sm bg-gray-200 hover:bg-gray-300 rounded ${isArabic ? 'font-cairo' : ''}`}
                      style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}
                    >
                      {user.is_active ? t('admin.users.disable') : t('admin.users.enable')}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">👥</span>
              <p className={`${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.users.noUsers') || 'No admin users found'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsersPage;
