import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { adminUsersApi, adminRolesApi } from '../../services/adminApi';

interface AdminUser {
  id: number;
  name_en: string;
  name_ar: string;
  email: string;
  is_active: boolean;
  roles: Array<{ id: number; name_en: string; name_ar: string }>;
}

interface Role {
  id: number;
  name_en: string;
  name_ar: string;
}

const AdminUsersPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 50;
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [createForm, setCreateForm] = useState({
    name_en: '',
    name_ar: '',
    email: '',
    password: '',
  });
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminUsersApi.getAll({ page, per_page: perPage });
      // Handle different response structures
      const usersData = response.data?.data || response.data || [];
      setUsers(Array.isArray(usersData) ? usersData : []);
      setLastPage(response.data?.meta?.last_page || 1);
      setTotal(response.data?.meta?.total || 0);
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
  }, [isArabic, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const loadRoles = useCallback(async () => {
    try {
      const response = await adminRolesApi.getAll();
      const rolesData = response.data?.data || response.data || [];
      setRoles(Array.isArray(rolesData) ? rolesData : []);
    } catch {
      setRoles([]);
    }
  }, []);

  const openCreateModal = async () => {
    setError(null);
    setSuccess(null);
    setCreateForm({ name_en: '', name_ar: '', email: '', password: '' });
    setSelectedRoleIds([]);
    setCreateModalOpen(true);
    await loadRoles();
  };

  const closeCreateModal = () => {
    if (creating) return;
    setCreateModalOpen(false);
  };

  const handleCreate = async () => {
    const nameEn = createForm.name_en.trim();
    const nameAr = createForm.name_ar.trim();
    const email = createForm.email.trim();
    const password = createForm.password;

    if (!nameEn || !nameAr || !email || !password) {
      setError(isArabic ? 'يرجى ملء جميع الحقول' : 'Please fill all fields');
      return;
    }

    if (password.length < 8) {
      setError(isArabic ? 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' : 'Password must be at least 8 characters');
      return;
    }

    setCreating(true);
    setError(null);
    setSuccess(null);

    try {
      await adminUsersApi.create({
        name_en: nameEn,
        name_ar: nameAr,
        email,
        password,
        role_ids: selectedRoleIds.length > 0 ? selectedRoleIds : undefined,
      });

      setSuccess(isArabic ? 'تم إنشاء المستخدم بنجاح' : 'User created successfully');
      setCreateModalOpen(false);
      await loadUsers();
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      setError(err.response?.data?.message || (isArabic ? 'حدث خطأ أثناء إنشاء المستخدم' : 'Error creating user'));
    } finally {
      setCreating(false);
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
        <button
          onClick={openCreateModal}
          className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition"
        >
          {t('admin.users.create')}
        </button>
      </div>

      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded-r-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.707a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className={`${isArabic ? 'font-cairo' : ''}`}>{success}</span>
          </div>
        </div>
      )}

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

      {createModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className={`text-xl font-semibold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.users.create')}
              </h3>
              <button
                onClick={closeCreateModal}
                disabled={creating}
                className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.nameEn')}
                  </label>
                  <input
                    value={createForm.name_en}
                    onChange={(e) => setCreateForm({ ...createForm, name_en: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    placeholder={t('admin.users.nameEnPlaceholder')}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.nameAr')}
                  </label>
                  <input
                    value={createForm.name_ar}
                    onChange={(e) => setCreateForm({ ...createForm, name_ar: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    placeholder={t('admin.users.nameArPlaceholder')}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.email')}
                </label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                  placeholder={t('admin.users.emailPlaceholder')}
                />
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.password')}
                </label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                  placeholder={t('admin.users.passwordPlaceholder')}
                />
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.assignRoles')}
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-48 overflow-auto">
                  {roles.length === 0 ? (
                    <div className={`text-sm text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.roles.title')} {isArabic ? 'غير متاحة' : 'not available'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {roles.map((role) => (
                        <label key={role.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedRoleIds.includes(role.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedRoleIds([...selectedRoleIds, role.id]);
                              } else {
                                setSelectedRoleIds(selectedRoleIds.filter(id => id !== role.id));
                              }
                            }}
                            className="rounded text-school-green focus:ring-school-green w-4 h-4"
                          />
                          <span className={`text-sm ${isArabic ? 'font-cairo' : ''}`}>
                            {isArabic ? role.name_ar : role.name_en}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={closeCreateModal}
                disabled={creating}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleCreate}
                disabled={creating}
                className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? t('common.loading') : t('admin.users.create')}
              </button>
            </div>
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
        {lastPage > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <div className={`text-sm text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>
              {isArabic ? `الإجمالي: ${total}` : `Total: ${total}`}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${page <= 1 ? 'text-gray-400 border-gray-200 cursor-not-allowed' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}
              >
                {isArabic ? 'السابق' : 'Prev'}
              </button>
              <div className={`text-sm text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>
                {page} / {lastPage}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                disabled={page >= lastPage}
                className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${page >= lastPage ? 'text-gray-400 border-gray-200 cursor-not-allowed' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}
              >
                {isArabic ? 'التالي' : 'Next'}
              </button>
            </div>
          </div>
        )}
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
