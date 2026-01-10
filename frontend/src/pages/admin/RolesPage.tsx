import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { adminRolesApi, adminPermissionsApi } from '../../services/adminApi';

interface Role {
  id: number;
  code: string;
  name_en: string;
  name_ar: string;
  permissions_count?: number;
  created_at: string;
}

interface Permission {
  id: number;
  code: string;
  group_key: string;
  label_en: string;
  label_ar: string;
}

const RolesPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [rolePermissions, setRolePermissions] = useState<number[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminRolesApi.getAll();
      // Handle different response structures
      const rolesData = response.data?.data || response.data || [];
      setRoles(Array.isArray(rolesData) ? rolesData : []);
    } catch (error: unknown) {
      const err = error as { response?: { status?: number; data?: { message?: string } } };
      if (err.response?.status === 404 || err.response?.status === 501) {
        setRoles([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const openManagePermissions = async (role: Role) => {
    setSelectedRole(role);
    setModalOpen(true);
    setModalLoading(true);
    
    try {
      // Load all permissions
      const [allPermissionsRes, rolePermissionsRes] = await Promise.all([
        adminPermissionsApi.getAll(),
        adminRolesApi.getPermissions(role.id),
      ]);

      const allPermissions = Array.isArray(allPermissionsRes.data?.data) ? allPermissionsRes.data.data : [];
      const rolePerms = Array.isArray(rolePermissionsRes.data?.data) ? rolePermissionsRes.data.data : [];
      
      setPermissions(allPermissions);
      setRolePermissions(rolePerms.map((p: Permission) => p.id));
    } catch (error) {
      // Handle error
    } finally {
      setModalLoading(false);
    }
  };

  const togglePermission = (permissionId: number) => {
    setRolePermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const savePermissions = async () => {
    if (!selectedRole) return;

    setSaving(true);
    try {
      await adminRolesApi.updatePermissions(selectedRole.id, rolePermissions);
      setModalOpen(false);
      // Reload roles to update permissions count
      loadRoles();
    } catch (error) {
      // Handle error
    } finally {
      setSaving(false);
    }
  };

  const groupedPermissions = permissions.reduce((acc, permission) => {
    const group = permission.group_key || 'other';
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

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
          {t('admin.roles.title')}
        </h2>
        <button className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600">
          {t('admin.roles.create')}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-school-gray">
            <tr>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.roles.nameEn')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.roles.code')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.permissions.title')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{isArabic ? role.name_ar : role.name_en}</td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <code className="px-2 py-1 bg-gray-100 rounded text-sm">{role.code}</code>
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{role.permissions_count || 0}</td>
                <td className={`px-6 py-4 text-left ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <button 
                    onClick={() => openManagePermissions(role)}
                    className="px-3 py-1 text-sm bg-school-green text-white rounded hover:bg-school-green/80 transition-colors"
                  >
                    {t('admin.roles.managePermissions')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {roles.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">🔐</span>
              <p className={`${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.roles.noRoles') || 'No roles found'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Manage Permissions Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className={`text-2xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.roles.managePermissions')} - {selectedRole && (isArabic ? selectedRole.name_ar : selectedRole.name_en)}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {modalLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-school-dark-green"></div>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(groupedPermissions).map(([group, groupPermissions]) => (
                    <div key={group} className="border border-gray-200 rounded-lg p-4">
                      <h4 className={`text-lg font-semibold text-school-dark-green mb-3 ${isArabic ? 'font-cairo' : ''}`}>
                        {group}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {groupPermissions.map((permission) => (
                          <label
                            key={permission.id}
                            className="flex items-center gap-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={rolePermissions.includes(permission.id)}
                              onChange={() => togglePermission(permission.id)}
                              className="w-4 h-4 text-school-green rounded focus:ring-school-green"
                            />
                            <span className={`${isArabic ? 'font-cairo' : ''}`}>
                              {isArabic ? permission.label_ar : permission.label_en}
                            </span>
                            <code className="ml-auto text-xs text-gray-500">
                              {permission.code}
                            </code>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={savePermissions}
                disabled={saving}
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

export default RolesPage;
