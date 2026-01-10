import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminPermissionsApi } from '../../services/adminApi';

interface Permission {
  id: number;
  code: string;
  group_key: string;
  label_en: string;
  label_ar: string;
  description_en?: string;
  description_ar?: string;
  is_system?: boolean;
  is_active?: boolean;
}

const PermissionsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    group_key: '',
    label_en: '',
    label_ar: '',
    description_en: '',
    description_ar: '',
    is_system: false,
    is_active: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    try {
      const response = await adminPermissionsApi.getAll();
      const permissionsData = response.data?.data || response.data || [];
      setPermissions(Array.isArray(permissionsData) ? permissionsData : []);
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPermission(null);
    setFormData({
      code: '',
      group_key: '',
      label_en: '',
      label_ar: '',
      description_en: '',
      description_ar: '',
      is_system: false,
      is_active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (permission: Permission) => {
    setEditingPermission(permission);
    setFormData({
      code: permission.code || '',
      group_key: permission.group_key || '',
      label_en: permission.label_en || '',
      label_ar: permission.label_ar || '',
      description_en: permission.description_en || '',
      description_ar: permission.description_ar || '',
      is_system: permission.is_system || false,
      is_active: permission.is_active !== undefined ? permission.is_active : true,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPermission(null);
    setFormData({
      code: '',
      group_key: '',
      label_en: '',
      label_ar: '',
      description_en: '',
      description_ar: '',
      is_system: false,
      is_active: true,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingPermission) {
        // Update existing permission
        await adminPermissionsApi.update(editingPermission.id, formData);
      } else {
        // Create new permission
        await adminPermissionsApi.create(formData);
      }
      closeModal();
      loadPermissions();
    } catch (error) {
      // Handle error
      console.error('Error saving permission:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">{t('common.loading')}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
          {t('admin.permissions.title')}
        </h2>
        <button 
          onClick={openCreateModal}
          className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          {t('admin.permissions.create')}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-school-gray">
            <tr>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.permissions.code')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.permissions.labelEn')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.permissions.groupKey')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <code className="px-2 py-1 bg-gray-100 rounded text-sm">{permission.code}</code>
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{isArabic ? permission.label_ar : permission.label_en}</td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{permission.group_key}</td>
                <td className={`px-6 py-4 text-left ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <button 
                    onClick={() => openEditModal(permission)}
                    className="px-3 py-1 text-sm bg-school-green text-white rounded hover:bg-school-green/80 transition-colors"
                  >
                    {t('common.edit')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {permissions.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">🔑</span>
              <p className={`${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.permissions.noPermissions') || 'No permissions found'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className={`text-2xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                  {editingPermission ? t('admin.permissions.edit') : t('admin.permissions.create')}
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.permissions.code')}
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    disabled={editingPermission?.is_system || false}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.permissions.groupKey')}
                  </label>
                  <input
                    type="text"
                    value={formData.group_key}
                    onChange={(e) => setFormData({ ...formData, group_key: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.permissions.labelEn')}
                    </label>
                    <input
                      type="text"
                      value={formData.label_en}
                      onChange={(e) => setFormData({ ...formData, label_en: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.permissions.labelAr')}
                    </label>
                    <input
                      type="text"
                      value={formData.label_ar}
                      onChange={(e) => setFormData({ ...formData, label_ar: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.permissions.descriptionEn')}
                    </label>
                    <textarea
                      value={formData.description_en}
                      onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.permissions.descriptionAr')}
                    </label>
                    <textarea
                      value={formData.description_ar}
                      onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                      rows={3}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4 h-4 text-school-green rounded focus:ring-school-green"
                    />
                    <span className={`${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.users.isActive')}
                    </span>
                  </label>

                  {editingPermission?.is_system && (
                    <span className={`text-sm text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.roles.isSystem') || 'System Permission'}
                    </span>
                  )}
                  {!editingPermission && (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_system}
                        onChange={(e) => setFormData({ ...formData, is_system: e.target.checked })}
                        className="w-4 h-4 text-school-green rounded focus:ring-school-green"
                      />
                      <span className={`${isArabic ? 'font-cairo' : ''}`}>
                        {t('admin.roles.isSystem') || 'System Permission'}
                      </span>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !formData.code || !formData.group_key || !formData.label_en || !formData.label_ar}
                className="px-4 py-2 bg-school-green text-white rounded-lg hover:bg-school-dark-green transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? t('common.loading') : t('common.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionsPage;
