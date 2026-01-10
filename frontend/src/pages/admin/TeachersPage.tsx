import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { adminMappingsApi, adminFilesApi, adminTeachersApi } from '../../services/adminApi';
import { Eye, Edit } from 'lucide-react';

interface Teacher {
  id: number;
  name_en: string;
  name_ar: string;
  username: string;
  email: string;
  subjects_count?: number;
  grades_count?: number;
  files_count?: number;
}

interface TeacherAssignment {
  id: number;
  teacher: { id: number; name_en: string; name_ar: string };
  subject: { id: number; name_en: string; name_ar: string };
  grade: { id: number; name_en: string; name_ar: string };
}

interface TeacherFile {
  id: number;
  file_name: string;
  file_type: string;
  file_size: number;
  grade?: { name_en: string; name_ar: string };
  subject?: { name_en: string; name_ar: string };
  created_at: string;
}

interface UpdateTeacherData {
  name_en: string;
  name_ar: string;
  username: string;
  email: string;
  password?: string;
  [key: string]: unknown;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const TeachersPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 50;
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [files, setFiles] = useState<TeacherFile[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name_en: '',
    name_ar: '',
    username: '',
    email: '',
    password: '',
  });
  const [editFormData, setEditFormData] = useState({
    id: 0,
    name_en: '',
    name_ar: '',
    username: '',
    email: '',
    password: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadTeachers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminTeachersApi.getAll({ page, per_page: perPage });
      const teachersData = response.data?.data;
      setTeachers(Array.isArray(teachersData) ? teachersData : []);
      setLastPage(response.data?.meta?.last_page || 1);
      setTotal(response.data?.meta?.total || 0);
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  const handleEditClick = (teacher: Teacher) => {
    setEditFormData({
      id: teacher.id,
      name_en: teacher.name_en,
      name_ar: teacher.name_ar,
      username: teacher.username,
      email: teacher.email,
      password: ''
    });
    setEditModalOpen(true);
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);
      setError(null);

      const updateData: UpdateTeacherData = {
        name_en: editFormData.name_en,
        name_ar: editFormData.name_ar,
        username: editFormData.username,
        email: editFormData.email,
      };

      if (editFormData.password && editFormData.password.trim() !== '') {
        updateData.password = editFormData.password;
      }

      await adminTeachersApi.update(editFormData.id, updateData);

      setSuccess(t('admin.users.updatedSuccessfully') || 'Teacher updated successfully');
      setEditModalOpen(false);
      loadTeachers();

      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (error) {
      console.error('Update error:', error);
      const err = error as ApiError;
      setError(err.response?.data?.message || 'Failed to update teacher');
    } finally {
      setSaving(false);
    }
  };

  const openViewModal = async (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setModalOpen(true);
    setModalLoading(true);

    try {
      // Load assignments and files for this teacher
      const [assignmentsRes, filesRes] = await Promise.all([
        adminMappingsApi.getAll({ teacher_id: teacher.id }),
        adminFilesApi.getAll({ teacher_id: teacher.id, page: 1, per_page: 50 }),
      ]);

      // Filter assignments for this teacher
      const teacherAssignments = assignmentsRes.data?.data || [];

      setAssignments(teacherAssignments);
      setFiles(filesRes.data?.data || []);
    } catch (error) {
      // Handle error
    } finally {
      setModalLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString(isArabic ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleCreate = async () => {
    if (!formData.name_en || !formData.name_ar || !formData.username || !formData.email || !formData.password) {
      setError(t('admin.users.fillAllFields'));
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await adminTeachersApi.create(formData);
      setSuccess(t('admin.users.teacherCreatedSuccess'));
      setCreateModalOpen(false);
      setFormData({ name_en: '', name_ar: '', username: '', email: '', password: '' });
      loadTeachers();
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      const err = error as ApiError;
      const errorMessage = err.response?.data?.message ||
        t('admin.users.errorCreatingTeacher');
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-8">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
          {t('admin.teachers.title')}
        </h2>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          {t('admin.users.addNewTeacher')}
        </button>

      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-4">
          <p className={isArabic ? 'font-cairo' : ''}>{success}</p>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
          <p className={isArabic ? 'font-cairo' : ''}>{error}</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead className="bg-school-gray">
              <tr>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.nameEn')}
                </th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.nameAr')}
                </th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.username') || (isArabic ? 'اسم المستخدم' : 'Username')}
                </th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.email')}
                </th>
                <th className={`px-6 py-3 text-center text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.mappings.subject')}
                </th>
                <th className={`px-6 py-3 text-center text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.mappings.grade')}
                </th>
                <th className={`px-6 py-3 text-center text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.files.title')}
                </th>
                <th className={`px-6 py-3 text-center text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((teacher) => (
                <tr key={teacher.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{teacher.name_en}</td>
                  <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{teacher.name_ar}</td>
                  <td className={`px-6 py-4 text-left text-sm font-mono text-gray-600`}>{teacher.username}</td>
                  <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{teacher.email}</td>
                  <td className={`px-6 py-4 text-center text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{teacher.subjects_count || 0}</td>
                  <td className={`px-6 py-4 text-center text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{teacher.grades_count || 0}</td>
                  <td className={`px-6 py-4 text-center text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{teacher.files_count || 0}</td>
                  <td className={`px-6 py-4 text-center text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openViewModal(teacher)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title={t('common.view')}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditClick(teacher)}
                        className="p-1.5 text-school-green hover:bg-green-50 rounded-lg transition-colors"
                        title={t('common.edit')}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
        {teachers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">👨‍🏫</span>
              <p className={`${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.teachers.noTeachers') || 'No teachers found'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* View Modal */}
      {modalOpen && selectedTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className={`text-2xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                  {isArabic ? selectedTeacher.name_ar : selectedTeacher.name_en}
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
                  {/* Teacher Info */}
                  <div className="bg-school-gray/50 rounded-lg p-4">
                    <h4 className={`text-lg font-semibold text-school-dark-green mb-3 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('profile.about') || 'Teacher Information'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className={`text-sm text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>
                          {t('admin.users.email')}:
                        </span>
                        <p className={`font-medium ${isArabic ? 'font-cairo' : ''}`}>
                          {selectedTeacher.email}
                        </p>
                      </div>
                      <div>
                        <span className={`text-sm text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>
                          {t('admin.files.title')}:
                        </span>
                        <p className={`font-medium ${isArabic ? 'font-cairo' : ''}`}>
                          {selectedTeacher.files_count || 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Assignments */}
                  <div>
                    <h4 className={`text-lg font-semibold text-school-dark-green mb-3 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.teacherAssignments')} ({assignments.length})
                    </h4>
                    {assignments.length === 0 ? (
                      <p className={`text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                        {t('admin.mappings.noMappings') || 'No assignments found'}
                      </p>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-school-gray">
                            <tr>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('admin.mappings.grade')}
                              </th>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('admin.mappings.subject')}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {assignments.map((assignment) => (
                              <tr key={assignment.id} className="border-b border-gray-100">
                                <td className="px-4 py-2">
                                  {isArabic ? assignment.grade.name_ar : assignment.grade.name_en}
                                </td>
                                <td className="px-4 py-2">
                                  {isArabic ? assignment.subject.name_ar : assignment.subject.name_en}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Files */}
                  <div>
                    <h4 className={`text-lg font-semibold text-school-dark-green mb-3 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.files.title')} ({files.length})
                    </h4>
                    {files.length === 0 ? (
                      <p className={`text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                        {t('myFiles.empty') || 'No files found'}
                      </p>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-school-gray">
                            <tr>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('myFiles.file')}
                              </th>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('admin.mappings.grade')}
                              </th>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('admin.mappings.subject')}
                              </th>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('myFiles.type')}
                              </th>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('myFiles.size')}
                              </th>
                              <th className={`px-4 py-2 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                {t('myFiles.date')}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {files.map((file) => (
                              <tr key={file.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="px-4 py-2">{file.file_name}</td>
                                <td className="px-4 py-2">
                                  {file.grade ? (isArabic ? file.grade.name_ar : file.grade.name_en) : '-'}
                                </td>
                                <td className="px-4 py-2">
                                  {file.subject ? (isArabic ? file.subject.name_ar : file.subject.name_en) : '-'}
                                </td>
                                <td className="px-4 py-2">{file.file_type}</td>
                                <td className="px-4 py-2">{formatFileSize(file.file_size)}</td>
                                <td className="px-4 py-2">{formatDate(file.created_at)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-school-green text-white rounded-lg hover:bg-school-dark-green transition-colors"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Teacher Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className={`text-2xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.addNewTeacher')}
                </h3>
                <button
                  onClick={() => {
                    setCreateModalOpen(false);
                    setFormData({ name_en: '', name_ar: '', username: '', email: '', password: '' });
                    setError(null);
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3">
                    <p className={isArabic ? 'font-cairo' : ''}>{error}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.users.nameEn')} *
                    </label>
                    <input
                      type="text"
                      value={formData.name_en}
                      onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                      placeholder={t('admin.users.nameEnPlaceholder')}
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.users.nameAr')} *
                    </label>
                    <input
                      type="text"
                      value={formData.name_ar}
                      onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                      placeholder={t('admin.users.nameArPlaceholder')}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.username') || (isArabic ? 'اسم المستخدم' : 'Username')} *
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    placeholder={t('admin.users.usernamePlaceholder') || (isArabic ? 'اسم المستخدم' : 'Username')}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.email')} *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    placeholder={t('admin.users.emailPlaceholder')}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.password')} *
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    placeholder={t('admin.users.passwordPlaceholder')}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setCreateModalOpen(false);
                  setFormData({ name_en: '', name_ar: '', username: '', email: '', password: '' });
                  setError(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleCreate}
                disabled={saving || !formData.name_en || !formData.name_ar || !formData.email || !formData.password}
                className="px-4 py-2 bg-school-green text-white rounded-lg hover:bg-school-dark-green transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? t('common.loading') : t('common.create')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Teacher Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className={`text-2xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.users.editTeacher') || (isArabic ? 'تعديل المعلم' : 'Edit Teacher')}
                </h3>
                <button
                  onClick={() => {
                    setEditModalOpen(false);
                    setError(null);
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3">
                    <p className={isArabic ? 'font-cairo' : ''}>{error}</p>
                  </div>
                )}
                {success && (
                  <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-3">
                    <p className={isArabic ? 'font-cairo' : ''}>{success}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.users.nameEn')} *
                    </label>
                    <input
                      type="text"
                      value={editFormData.name_en}
                      onChange={(e) => setEditFormData({ ...editFormData, name_en: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                      {t('admin.users.nameAr')} *
                    </label>
                    <input
                      type="text"
                      value={editFormData.name_ar}
                      onChange={(e) => setEditFormData({ ...editFormData, name_ar: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.username') || (isArabic ? 'اسم المستخدم' : 'Username')} *
                  </label>
                  <input
                    type="text"
                    value={editFormData.username}
                    onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                  />
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.email')} *
                  </label>
                  <input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                  />
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                    {t('admin.users.password')}
                  </label>
                  <input
                    type="password"
                    value={editFormData.password}
                    onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
                    placeholder={t('admin.users.passwordPlaceholderOptional') || (isArabic ? 'اتركه فارغاً للاحتفاظ بكلمة المرور الحالية' : 'Leave empty to keep current password')}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {t('admin.users.passwordHelp') || (isArabic ? 'اتركه فارغاً للاحتفاظ بكلمة المرور الحالية' : 'Leave empty to keep current password')}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setEditModalOpen(false);
                  setError(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleUpdate}
                disabled={saving || !editFormData.name_en || !editFormData.name_ar || !editFormData.username || !editFormData.email}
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

export default TeachersPage;
