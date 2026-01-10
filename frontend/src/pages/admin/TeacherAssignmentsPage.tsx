import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AxiosError } from 'axios';
import { adminMappingsApi, adminLookupsApi } from '../../services/adminApi';

interface Teacher {
  id: number;
  name_en: string;
  name_ar: string;
}

interface Grade {
  id: number;
  name_en: string;
  name_ar: string;
}

interface Subject {
  id: number;
  name_en: string;
  name_ar: string;
}

interface Mapping {
  id: number;
  teacher: Teacher | null;
  subject: Subject | null;
  grade: Grade | null;
  created_at: string;
}

const TeacherAssignmentsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedGradeIds, setSelectedGradeIds] = useState<number[]>([]);
  const [filterGrade, setFilterGrade] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const selectedTeacherId = selectedTeacher ? parseInt(selectedTeacher) : null;
  const selectedSubjectId = selectedSubject ? parseInt(selectedSubject) : null;

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [teachersRes, gradesRes, subjectsRes, mappingsRes] = await Promise.all([
        adminLookupsApi.getTeachers(),
        adminLookupsApi.getGrades(),
        adminLookupsApi.getSubjects(),
        adminMappingsApi.getAll(),
      ]);
      setTeachers(Array.isArray(teachersRes.data?.data) ? teachersRes.data.data : []);
      setGrades(Array.isArray(gradesRes.data?.data) ? gradesRes.data.data : []);
      setSubjects(Array.isArray(subjectsRes.data?.data) ? subjectsRes.data.data : []);
      setMappings(Array.isArray(mappingsRes.data?.data) ? mappingsRes.data.data : []);
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const assignedGradeIdsForTeacher = useMemo(() => {
    const ids = new Set<number>();
    if (!selectedTeacherId) return ids;
    mappings.forEach(m => {
      if (m.teacher?.id !== selectedTeacherId) return;
      if (m.grade?.id) ids.add(m.grade.id);
    });
    return ids;
  }, [mappings, selectedTeacherId]);

  const assignedGradeIdsForTeacherAndSubject = useMemo(() => {
    const ids = new Set<number>();
    if (!selectedTeacherId || !selectedSubjectId) return ids;
    mappings.forEach(m => {
      if (m.teacher?.id !== selectedTeacherId) return;
      if (m.subject?.id !== selectedSubjectId) return;
      if (m.grade?.id) ids.add(m.grade.id);
    });
    return ids;
  }, [mappings, selectedTeacherId, selectedSubjectId]);

  const selectableGradeIds = useMemo(() => {
    if (!selectedTeacherId || !selectedSubjectId) return grades.map(g => g.id);
    return grades.filter(g => !assignedGradeIdsForTeacherAndSubject.has(g.id)).map(g => g.id);
  }, [assignedGradeIdsForTeacherAndSubject, grades, selectedSubjectId, selectedTeacherId]);

  const handleAssign = async () => {
    if (!selectedTeacher || !selectedSubject || selectedGradeIds.length === 0) {
      setError(t('admin.mappings.selectTeacher') + ' ' + (isArabic ? 'والصف والمادة' : 'and Grade and Subject'));
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Create assignments for all selected grades
      const promises = selectedGradeIds.map(gradeId =>
        adminMappingsApi.create({
          teacher_id: parseInt(selectedTeacher),
          grade_id: gradeId,
          subject_id: parseInt(selectedSubject),
        }).catch(err => {
          // Ignore "already exists" errors to allow bulk operations to proceed
          if (err.response?.status === 422 && err.response?.data?.message?.includes('exists')) {
            return null;
          }
          throw err;
        })
      );

      await Promise.all(promises);

      setSuccess(t('admin.mappings.createdSuccess'));
      setSelectedGradeIds([]);
      loadData();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      const errorMessage = error.response?.data?.message ||
        t('admin.mappings.errorCreating');
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (mappingId: number) => {
    try {
      await adminMappingsApi.delete(mappingId);
      setMappings(mappings.filter(m => m.id !== mappingId));
      setDeleteConfirm(null);
      setSuccess(t('admin.mappings.deletedSuccess'));
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError(t('admin.mappings.errorDeleting'));
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString(isArabic ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Filter mappings based on selected filters
  const filteredMappings = mappings.filter((mapping) => {
    if (filterTeacher && mapping.teacher?.id !== parseInt(filterTeacher)) return false;
    if (filterGrade && mapping.grade?.id !== parseInt(filterGrade)) return false;
    if (filterSubject && mapping.subject?.id !== parseInt(filterSubject)) return false;
    return true;
  });

  const clearFilters = () => {
    setFilterTeacher('');
    setFilterGrade('');
    setFilterSubject('');
  };

  const hasActiveFilters = filterTeacher || filterGrade || filterSubject;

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
      <h2 className={`text-3xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
        {t('admin.mappings.title')}
      </h2>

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

      {/* Create Assignment Form */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className={`text-xl font-semibold text-school-dark-green mb-4 ${isArabic ? 'font-cairo' : ''}`}>
          {t('admin.mappings.create')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.mappings.teacher')}
            </label>
            <select
              value={selectedTeacher}
              onChange={(e) => {
                setSelectedTeacher(e.target.value);
                setSelectedGradeIds([]);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
            >
              <option value="">{t('common.select')}</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {isArabic ? t.name_ar : t.name_en}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.mappings.subject')}
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedGradeIds([]);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
            >
              <option value="">{t('common.select')}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {isArabic ? s.name_ar : s.name_en}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.mappings.grade')}
            </label>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-200">
                <input
                  type="checkbox"
                  id="selectAllGrades"
                  checked={selectableGradeIds.length > 0 && selectedGradeIds.length === selectableGradeIds.length}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedGradeIds(selectableGradeIds);
                    } else {
                      setSelectedGradeIds([]);
                    }
                  }}
                  className="rounded text-school-green focus:ring-school-green w-4 h-4"
                />
                <label htmlFor="selectAllGrades" className={`text-sm font-medium ${isArabic ? 'font-cairo' : ''}`}>
                  {isArabic ? 'تحديد الكل' : 'Select All'}
                </label>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left">
                      <th className={`py-2 text-sm font-semibold text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>
                        {t('admin.mappings.grade')}
                      </th>
                      <th className={`py-2 text-sm font-semibold text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>
                        {isArabic ? 'مُعيَّن' : 'Assigned'}
                      </th>
                      <th className={`py-2 text-sm font-semibold text-gray-700 ${isArabic ? 'font-cairo' : ''}`}>
                        {selectedSubjectId ? (isArabic ? 'لهذه المادة' : 'For this subject') : (isArabic ? 'تحديد' : 'Select')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map(g => {
                      const assignedInAnySubject = selectedTeacherId ? assignedGradeIdsForTeacher.has(g.id) : false;
                      const assignedInSelectedSubject = selectedTeacherId && selectedSubjectId
                        ? assignedGradeIdsForTeacherAndSubject.has(g.id)
                        : false;

                      const canSelect = !selectedTeacherId || !selectedSubjectId ? true : !assignedInSelectedSubject;

                      return (
                        <tr key={g.id} className="border-t border-gray-200">
                          <td className={`py-2 pr-4 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                            {isArabic ? g.name_ar : g.name_en}
                          </td>
                          <td className={`py-2 pr-4 text-sm ${isArabic ? 'font-cairo' : ''}`}>
                            {assignedInAnySubject ? '✓' : ''}
                          </td>
                          <td className="py-2">
                            {selectedTeacherId && selectedSubjectId && assignedInSelectedSubject ? (
                              <span className={`text-sm text-school-green font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                                ✓
                              </span>
                            ) : (
                              <input
                                type="checkbox"
                                id={`grade-${g.id}`}
                                disabled={!canSelect}
                                checked={selectedGradeIds.includes(g.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedGradeIds([...selectedGradeIds, g.id]);
                                  } else {
                                    setSelectedGradeIds(selectedGradeIds.filter(id => id !== g.id));
                                  }
                                }}
                                className="rounded text-school-green focus:ring-school-green w-4 h-4 disabled:opacity-50 disabled:cursor-not-allowed"
                              />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={handleAssign}
          disabled={saving}
          className="px-6 py-2 bg-school-orange text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? t('common.loading') : t('admin.mappings.create')}
        </button>
      </div>

      {/* Existing Assignments */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className={`text-xl font-semibold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.mappings.existingAssignments') || 'Existing Assignments'} ({filteredMappings.length})
            </h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
              >
                {t('common.clearFilters')}
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.mappings.teacher')} ({t('admin.files.filters') || 'Filter'})
              </label>
              <select
                value={filterTeacher}
                onChange={(e) => setFilterTeacher(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
              >
                <option value="">{t('common.all')}</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {isArabic ? t.name_ar : t.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.mappings.grade')} ({t('admin.files.filters') || 'Filter'})
              </label>
              <select
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
              >
                <option value="">{t('common.all')}</option>
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {isArabic ? g.name_ar : g.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
                {t('admin.mappings.subject')} ({t('admin.files.filters') || 'Filter'})
              </label>
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
              >
                <option value="">{t('common.all')}</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {isArabic ? s.name_ar : s.name_en}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        {filteredMappings.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">📝</span>
              <p className={isArabic ? 'font-cairo' : ''}>
                {hasActiveFilters
                  ? t('admin.mappings.noAssignmentsMatch')
                  : (t('admin.mappings.noMappings') || 'No assignments found')}
              </p>
            </div>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-school-gray">
              <tr>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.mappings.teacher')}
                </th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.mappings.grade')}
                </th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('admin.mappings.subject')}
                </th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('myFiles.date')}
                </th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredMappings.map((mapping) => (
                <tr key={mapping.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {mapping.teacher ? (isArabic ? mapping.teacher.name_ar : mapping.teacher.name_en) : '-'}
                  </td>
                  <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {mapping.grade ? (isArabic ? mapping.grade.name_ar : mapping.grade.name_en) : '-'}
                  </td>
                  <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {mapping.subject ? (isArabic ? mapping.subject.name_ar : mapping.subject.name_en) : '-'}
                  </td>
                  <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {formatDate(mapping.created_at)}
                  </td>
                  <td className={`px-6 py-4 text-left ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                    {deleteConfirm === mapping.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDelete(mapping.id)}
                          className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                        >
                          {t('common.confirm')}
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                        >
                          {t('common.cancel')}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(mapping.id)}
                        className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                      >
                        {t('common.delete')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default TeacherAssignmentsPage;

