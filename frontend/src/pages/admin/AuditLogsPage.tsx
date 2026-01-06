import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminAuditApi } from '../../services/adminApi';

const AuditLogsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const response = await adminAuditApi.getAll();
      setLogs(response.data.data || []);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      <h2 className={`text-3xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
        {t('admin.audit.title')}
      </h2>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-school-gray">
            <tr>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.audit.adminUser')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.audit.action')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.audit.entity')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.audit.timestamp')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.audit.ipAddress')}
              </th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="px-6 py-4">
                  {isArabic ? log.admin_user?.name_ar : log.admin_user?.name_en}
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-school-green/10 text-school-green rounded text-sm">
                    {log.action}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {log.entity_type} #{log.entity_id}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{log.ip_address}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogsPage;

