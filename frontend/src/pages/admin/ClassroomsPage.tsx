import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminClassroomsApi, adminLookupsApi } from '../../services/adminApi';

interface Classroom {
  id: number;
  code: string;
  name_en: string;
  name_ar: string;
  grade_id: number | null;
  grade: {
    id: number;
    code: string;
    name_en: string;
    name_ar: string;
  } | null;
  is_active: boolean;
  active_tokens_count: number;
  settings_count: number;
}

interface Grade {
  id: number;
  code: string;
  name_en: string;
  name_ar: string;
}

const ClassroomsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState<Classroom | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filterGradeId, setFilterGradeId] = useState<number | ''>('');

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingClassroomId, setDeletingClassroomId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name_en: '',
    name_ar: '',
    grade_id: '' as number | '',
    is_active: true
  });

  useEffect(() => {
    loadClassrooms();
    loadGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterGradeId]);

  const resetForm = () => {
    setFormData({
      code: '',
      name_en: '',
      name_ar: '',
      grade_id: '',
      is_active: true
    });
    setError(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await adminClassroomsApi.create(formData);
      setShowCreateModal(false);
      resetForm();
      loadClassrooms();
    } catch (error: unknown) {
        console.error('Error creating classroom:', error);
        const err = error as { response?: { data?: { message?: string } } };
        setError(err.response?.data?.message || (isArabic ? 'حدث خطأ أثناء إنشاء الفصل' : 'Error creating classroom'));
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (classroom: Classroom) => {
    setFormData({
      code: classroom.code,
      name_en: classroom.name_en,
      name_ar: classroom.name_ar,
      grade_id: classroom.grade_id || '',
      is_active: classroom.is_active
    });
    setSelectedClassroom(classroom);
    setShowEditModal(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassroom) return;

    try {
      setLoading(true);
      await adminClassroomsApi.update(selectedClassroom.id, formData);
      setShowEditModal(false);
      setSelectedClassroom(null);
      resetForm();
      loadClassrooms();
    } catch (error: unknown) {
        console.error('Error updating classroom:', error);
        const err = error as { response?: { data?: { message?: string } } };
        setError(err.response?.data?.message || (isArabic ? 'حدث خطأ أثناء تحديث الفصل' : 'Error updating classroom'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeletingClassroomId(id);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deletingClassroomId) return;

    try {
      setLoading(true);
      await adminClassroomsApi.delete(deletingClassroomId);
      setShowDeleteModal(false);
      setDeletingClassroomId(null);
      loadClassrooms();
    } catch (error: unknown) {
        console.error('Error deleting classroom:', error);
        const err = error as { response?: { data?: { message?: string } } };
        setError(err.response?.data?.message || (isArabic ? 'حدث خطأ أثناء حذف الفصل' : 'Error deleting classroom'));
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (classroom: Classroom) => {
    try {
        setLoading(true);
        await adminClassroomsApi.update(classroom.id, { is_active: !classroom.is_active });
        loadClassrooms();
    } catch (error: unknown) {
        console.error('Error toggling status:', error);
        const err = error as { response?: { data?: { message?: string } } };
        setError(err.response?.data?.message || (isArabic ? 'حدث خطأ أثناء تغيير الحالة' : 'Error changing status'));
    } finally {
        setLoading(false);
    }
  };


  const loadClassrooms = async () => {
    try {
      setLoading(true);
      const params: Record<string, unknown> = {};
      if (filterGradeId) {
        params.grade_id = filterGradeId;
      }
      const response = await adminClassroomsApi.getAll(params);
      const classroomsData = response.data?.data || response.data || [];
      setClassrooms(Array.isArray(classroomsData) ? classroomsData : []);
      setError(null);
    } catch (error: unknown) {
      console.error('Error loading classrooms:', error);
      const err = error as { response?: { status?: number; data?: { message?: string } } };
      if (err.response?.status === 401) {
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

  const loadGrades = async () => {
    try {
      const response = await adminLookupsApi.getGrades();
      const gradesData = response.data?.data || response.data || [];
      setGrades(Array.isArray(gradesData) ? gradesData : []);
    } catch (error) {
      console.error('Error loading grades:', error);
    }
  };

  const handleViewDetails = async (classroom: Classroom) => {
    try {
      const response = await adminClassroomsApi.getById(classroom.id);
      setSelectedClassroom(response.data?.data || response.data);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error loading classroom details:', error);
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
          {t('admin.classrooms.title')}
        </h2>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition"
        >
          {t('admin.classrooms.create')}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex gap-4 items-center">
          <label className={`text-sm font-semibold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
            {t('admin.classrooms.filterByGrade')}:
          </label>
          <select
            value={filterGradeId}
            onChange={(e) => setFilterGradeId(e.target.value ? Number(e.target.value) : '')}
            className="border border-gray-300 rounded-lg px-4 py-2 min-w-[200px]"
          >
            <option value="">{t('common.all')}</option>
            {grades.map((grade) => (
              <option key={grade.id} value={grade.id}>
                {isArabic ? grade.name_ar : grade.name_en}
              </option>
            ))}
          </select>
        </div>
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

      {/* Classrooms Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-school-gray">
            <tr>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.classrooms.code')}
              </th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.classrooms.name')}
              </th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.classrooms.grade')}
              </th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.classrooms.status')}
              </th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.classrooms.tokens')}
              </th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.classrooms.settings')}
              </th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {classrooms.length === 0 ? (
              <tr>
                <td colSpan={7} className={`px-6 py-8 text-center text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.classrooms.noClassrooms')}
                </td>
              </tr>
            ) : (
              classrooms.map((classroom) => (
                <tr key={classroom.id} className="hover:bg-gray-50">
                  <td className={`px-6 py-4 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                    {classroom.code}
                  </td>
                  <td className={`px-6 py-4 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                    {isArabic ? classroom.name_ar : classroom.name_en}
                  </td>
                  <td className={`px-6 py-4 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                    {classroom.grade ? (isArabic ? classroom.grade.name_ar : classroom.grade.name_en) : '-'}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={() => handleToggleStatus(classroom)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      classroom.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    } ${isArabic ? 'font-cairo' : ''}`}>
                      {classroom.is_active ? t('admin.classrooms.active') : t('admin.classrooms.inactive')}
                    </button>
                  </td>
                  <td className={`px-6 py-4 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                    {classroom.active_tokens_count}
                  </td>
                  <td className={`px-6 py-4 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                    {classroom.settings_count}
                  </td>
                  <td className="px-6 py-4 text-sm flex gap-2">
                    <button
                      onClick={() => handleViewDetails(classroom)}
                      className="text-school-green hover:text-school-dark-green font-semibold"
                    >
                      {t('common.view')}
                    </button>
                    <button
                      onClick={() => handleEditClick(classroom)}
                      className="text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      {t('common.edit') || 'Edit'}
                    </button>
                    <button
                      onClick={() => handleDeleteClick(classroom.id)}
                      className="text-red-600 hover:text-red-800 font-semibold"
                    >
                      {t('common.delete') || 'Delete'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className={`text-xl font-bold mb-4 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.classrooms.create')}
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.code')}</label>
                    <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => setFormData({...formData, code: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                    />
                </div>
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.name_en')}</label>
                    <input
                        type="text"
                        value={formData.name_en}
                        onChange={(e) => setFormData({...formData, name_en: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                    />
                </div>
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.name_ar')}</label>
                    <input
                        type="text"
                        value={formData.name_ar}
                        onChange={(e) => setFormData({...formData, name_ar: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                    />
                </div>
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.grade')}</label>
                    <select
                        value={formData.grade_id}
                        onChange={(e) => setFormData({...formData, grade_id: Number(e.target.value)})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                    >
                        <option value="">{t('common.select')}</option>
                        {grades.map(grade => (
                            <option key={grade.id} value={grade.id}>
                                {isArabic ? grade.name_ar : grade.name_en}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                    <button
                        type="button"
                        onClick={() => { setShowCreateModal(false); resetForm(); }}
                        className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 transition"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition"
                    >
                        {t('common.save')}
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className={`text-xl font-bold mb-4 ${isArabic ? 'font-cairo' : ''}`}>
              {t('common.edit')}
            </h3>
            <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.code')}</label>
                    <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => setFormData({...formData, code: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                    />
                </div>
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.name_en')}</label>
                    <input
                        type="text"
                        value={formData.name_en}
                        onChange={(e) => setFormData({...formData, name_en: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                    />
                </div>
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.name_ar')}</label>
                    <input
                        type="text"
                        value={formData.name_ar}
                        onChange={(e) => setFormData({...formData, name_ar: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                    />
                </div>
                <div>
                    <label className={`block text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>{t('admin.classrooms.grade')}</label>
                    <select
                        value={formData.grade_id}
                        onChange={(e) => setFormData({...formData, grade_id: Number(e.target.value)})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                    >
                        <option value="">{t('common.select')}</option>
                        {grades.map(grade => (
                            <option key={grade.id} value={grade.id}>
                                {isArabic ? grade.name_ar : grade.name_en}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="is_active"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                        className="rounded text-school-orange focus:ring-school-orange"
                    />
                    <label htmlFor="is_active" className={`text-sm font-medium text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>
                        {t('admin.classrooms.active')}
                    </label>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                    <button
                        type="button"
                        onClick={() => { setShowEditModal(false); resetForm(); }}
                        className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 transition"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition"
                    >
                        {t('common.save')}
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className={`text-xl font-bold mb-4 ${isArabic ? 'font-cairo' : ''}`}>
              {t('common.confirmDelete')}
            </h3>
            <p className={`text-gray-600 mb-6 ${isArabic ? 'font-cairo' : ''}`}>
              {t('common.deleteMessage')}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => { setShowDeleteModal(false); setDeletingClassroomId(null); }}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 transition"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                {t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal - Placeholder for now */}
      {showDetailsModal && selectedClassroom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className={`text-xl font-bold mb-4 ${isArabic ? 'font-cairo' : ''}`}>
              {isArabic ? selectedClassroom.name_ar : selectedClassroom.name_en}
            </h3>
            <p className={`text-gray-600 ${isArabic ? 'font-cairo' : ''}`}>
              Details modal with tokens, settings, and audit logs will be implemented here
            </p>
            <button
              onClick={() => {
                setShowDetailsModal(false);
                setSelectedClassroom(null);
              }}
              className="mt-4 px-4 py-2 bg-gray-300 rounded-lg"
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassroomsPage;

