import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { adminAuditApi } from '../../services/adminApi';

interface AuditLog {
  id: number;
  admin_user?: {
    name_en?: string;
    name_ar?: string;
  };
  action: string;
  entity_type: string | null;
  entity_id: number | null;
  created_at: string;
  ip_address: string | null;
}

const AuditLogsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 50;

  const loadLogs = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const response = await adminAuditApi.getAll({ page, per_page: perPage });
      const logsData = response.data?.data;
      setLogs(Array.isArray(logsData) ? logsData : []);
      setLastPage(response.data?.meta?.last_page || 1);
      setTotal(response.data?.meta?.total || response.data?.total || 0);
    } catch (error) {
      const err = error as { response?: { status?: number; data?: { message?: string } } };
      if (err.response?.status === 401) {
        setError(t('common.sessionExpired'));
      } else if (err.response?.status === 403) {
        setError(t('common.noPermission'));
      } else {
        setError(err.response?.data?.message || t('common.error'));
      }
    } finally {
      setLoading(false);
    }
  }, [page, t]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  if (loading) return <div className="text-center py-8">{t('common.loading')}</div>;
  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md w-full text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className={`text-xl font-bold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}>
            {t('common.error')}
          </h2>
          <p className={`text-gray-600 mb-6 ${isArabic ? 'font-cairo' : ''}`}>{error}</p>
          <button
            onClick={loadLogs}
            className={`px-6 py-2 bg-school-green text-white rounded-lg hover:bg-school-dark-green transition-colors font-semibold ${isArabic ? 'font-cairo' : ''}`}
          >
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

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
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className={`px-6 py-12 text-center text-sm text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.dashboard.noActivity')}
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className={`px-6 py-4 ${isArabic ? 'font-cairo' : ''}`}>
                    {isArabic ? log.admin_user?.name_ar : log.admin_user?.name_en}
                  </td>
                  <td className={`px-6 py-4 ${isArabic ? 'font-cairo' : ''}`}>
                    <span className={`px-2 py-1 bg-school-green/10 text-school-green rounded text-sm ${isArabic ? 'font-cairo' : ''}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>
                    {(log.entity_type || '-') + (log.entity_id ? ` #${log.entity_id}` : '')}
                  </td>
                  <td className={`px-6 py-4 text-sm text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>
                    {new Date(log.created_at).toLocaleString(i18n.language === 'ar' ? 'ar-SA' : 'en-US')}
                  </td>
                  <td className={`px-6 py-4 text-sm text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>{log.ip_address || '-'}</td>
                </tr>
              ))
            )}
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
      </div>
    </div>
  );
};

export default AuditLogsPage;

