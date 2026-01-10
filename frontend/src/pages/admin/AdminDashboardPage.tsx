import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { adminStatsApi, adminAuditApi } from '../../services/adminApi';
import { motion } from 'framer-motion';

interface Stats {
  total_teachers: number;
  total_files: number;
  total_admin_users: number;
  total_roles: number;
  total_permissions: number;
}

interface AuditLog {
  id: number;
  admin_user: {
    name_en: string;
    name_ar: string;
  };
  action: string;
  entity_type: string;
  entity_id: number;
  created_at: string;
  ip_address: string;
}

const AdminDashboardPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isArabic = i18n.language === 'ar';
  const [stats, setStats] = useState<Stats | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [statsResponse, auditResponse] = await Promise.all([
        adminStatsApi.getStats(),
        adminAuditApi.getAll({ limit: 10 }),
      ]);
      setStats(statsResponse.data?.stats || null);
      
      const logs = auditResponse.data?.data;
      setAuditLogs(Array.isArray(logs) ? logs : []);
    } catch (error: unknown) {
      const err = error as { response?: { status?: number; data?: { message?: string } } };
      // Show error message instead of redirecting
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
  }, [t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">⚠️</span>
            <h3 className={`text-lg font-bold text-red-800 ${isArabic ? 'font-cairo' : ''}`}>
              {t('common.error')}
            </h3>
          </div>
          <p className={`text-red-600 ${isArabic ? 'font-cairo' : ''}`}>{error}</p>
          <button
            onClick={loadData}
            className="mt-4 px-4 py-2 bg-school-green text-white rounded-lg hover:bg-school-dark-green transition-colors"
          >
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: t('admin.dashboard.totalTeachers'),
      value: stats?.total_teachers || 0,
      icon: '👨‍🏫',
      color: 'from-school-green to-school-green/80',
      onClick: () => navigate('/admin/teachers'),
    },
    {
      title: t('admin.dashboard.totalFiles'),
      value: stats?.total_files || 0,
      icon: '📁',
      color: 'from-school-orange to-orange-600',
      onClick: () => navigate('/admin/files'),
    },
    {
      title: t('admin.dashboard.totalAdminUsers'),
      value: stats?.total_admin_users || 0,
      icon: '👥',
      color: 'from-school-green to-school-green/80',
      onClick: () => navigate('/admin/users'),
    },
    {
      title: t('admin.dashboard.totalRoles'),
      value: stats?.total_roles || 0,
      icon: '🔐',
      color: 'from-school-dark-green to-school-green',
      onClick: () => navigate('/admin/roles'),
    },
    {
      title: t('admin.dashboard.totalPermissions'),
      value: stats?.total_permissions || 0,
      icon: '🔑',
      color: 'from-school-green to-school-green/80',
      onClick: () => navigate('/admin/permissions'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className={`text-3xl font-bold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}>
          {t('admin.dashboard.title')}
        </h2>
        <p className={`text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.dashboard.subtitle')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {statCards.map((card, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={card.onClick}
            className="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-l-4 border-school-green group"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl group-hover:scale-110 transition-transform duration-300">{card.icon}</span>
              <div className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-lg flex items-center justify-center opacity-20 group-hover:opacity-30 transition-opacity`} />
            </div>
            <h3 className={`text-4xl font-bold text-school-dark-green mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {card.value.toLocaleString()}
            </h3>
            <p className={`text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{card.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
            {t('admin.dashboard.recentActivity')}
          </h3>
          {auditLogs.length > 0 && (
            <button
              onClick={() => navigate('/admin/audit-logs')}
              className="text-sm text-school-green hover:text-school-dark-green font-semibold flex items-center gap-2"
            >
              {t('admin.dashboard.viewAll')}
              <span>→</span>
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-school-gray">
                <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    <span className="font-semibold">{t('admin.audit.timestamp')}</span>
                  </span>
                </th>
                <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <span className={`px-3 py-1 bg-school-green/10 text-school-green rounded-full text-xs font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {t('admin.audit.action')}
                  </span>
                </th>
                <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    <span className="font-semibold">{t('admin.audit.entity')}</span>
                  </span>
                </th>
                <th className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-school-green/10 rounded-full flex items-center justify-center text-school-green font-bold text-sm">
                      {isArabic ? 'م' : 'U'}
                    </div>
                    <span className={`font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {t('admin.audit.adminUser')}
                    </span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className={`px-6 py-12 text-center text-sm text-gray-500 ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">📋</span>
                      <p className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{t('admin.dashboard.noActivity')}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr 
                    key={log.id} 
                    className="border-b border-gray-100 hover:bg-school-green/5 transition-colors"
                  >
                    <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {new Date(log.created_at).toLocaleString(i18n.language === 'ar' ? 'ar-SA' : 'en-US')}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      <span className={`px-3 py-1 bg-school-green/10 text-school-green rounded-full text-xs font-semibold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {log.action}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      <span className={`${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                        {log.entity_type ? `${log.entity_type} #${log.entity_id}` : '-'}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                      {log.admin_user ? (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-school-green/10 rounded-full flex items-center justify-center text-school-green font-bold text-sm">
                            {(isArabic ? log.admin_user.name_ar : log.admin_user.name_en || 'A').charAt(0).toUpperCase()}
                          </div>
                          <span className={`font-medium ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                            {isArabic ? log.admin_user.name_ar : log.admin_user.name_en}
                          </span>
                        </div>
                      ) : (
                        <span className={`text-gray-400 italic ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>N/A</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
