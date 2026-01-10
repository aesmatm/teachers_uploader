import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { adminFilesApi, adminLookupsApi } from '../../services/adminApi';

type ViewMode = 'grid-large' | 'grid-small' | 'list';

interface File {
  id: number;
  file_name: string;
  file_type: string;
  file_size?: number;
  teacher?: { id: number; name_en?: string; name_ar?: string };
  grade?: { id: number; name_en?: string; name_ar?: string };
  subject?: { id: number; name_en?: string; name_ar?: string };
  created_at?: string;
}

interface LookupItem {
  id: number;
  name_en?: string;
  name_ar?: string;
}

const FilesPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [filteredFiles, setFilteredFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('grid-large');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterFileType, setFilterFileType] = useState('');
  const [teachers, setTeachers] = useState<LookupItem[]>([]);
  const [grades, setGrades] = useState<LookupItem[]>([]);
  const [subjects, setSubjects] = useState<LookupItem[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 50;

  const loadLookups = useCallback(async () => {
    try {
      setLoading(true);
      const [teachersRes, gradesRes, subjectsRes] = await Promise.all([
        adminLookupsApi.getTeachers(),
        adminLookupsApi.getGrades(),
        adminLookupsApi.getSubjects(),
      ]);
      setTeachers(teachersRes.data.data || []);
      setGrades(gradesRes.data.data || []);
      setSubjects(subjectsRes.data.data || []);
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFiles = useCallback(async () => {
    try {
      setLoading(true);

      const filesRes = await adminFilesApi.getAll({
        page,
        per_page: perPage,
        teacher_id: filterTeacher || undefined,
        grade_id: filterGrade || undefined,
        subject_id: filterSubject || undefined,
        file_type: filterFileType || undefined,
      });

      setFilteredFiles(Array.isArray(filesRes.data?.data) ? filesRes.data.data : []);
      setLastPage(filesRes.data?.meta?.last_page || 1);
      setTotal(filesRes.data?.meta?.total || 0);
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, [filterTeacher, filterGrade, filterSubject, filterFileType, page]);

  useEffect(() => {
    loadLookups();
  }, [loadLookups]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  useEffect(() => {
    setPage(1);
  }, [filterTeacher, filterGrade, filterSubject, filterFileType]);

  const handleDelete = async (fileId: number) => {
    try {
      await adminFilesApi.delete(fileId);
      setFilteredFiles((prev) => prev.filter((f) => f.id !== fileId));
      setDeleteConfirm(null);
    } catch (error) {
      // Handle error
    }
  };

  const handleDownload = (fileId: number) => {
    const downloadUrl = adminFilesApi.getFileDownloadUrl(fileId);
    window.open(downloadUrl, '_blank');
  };

  const formatFileSize = (bytes: number = 0): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };


  const getFileIcon = (fileType: string): string => {
    switch (fileType) {
      case 'pdf': return '📄';
      case 'video': return '🎥';
      case 'image': return '🖼️';
      case 'exam': return '📝';
      case 'worksheet': return '📋';
      default: return '📁';
    }
  };

  const clearFilters = () => {
    setFilterTeacher('');
    setFilterGrade('');
    setFilterSubject('');
    setFilterFileType('');
    setPage(1);
  };

  const hasActiveFilters = filterTeacher || filterGrade || filterSubject || filterFileType;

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

  const renderGridView = (size: 'large' | 'small') => {
    const cols = size === 'large' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 md:grid-cols-4 lg:grid-cols-6';
    const cardSize = size === 'large' ? 'h-64' : 'h-40';

    return (
      <div className={`grid ${cols} gap-4`}>
        {filteredFiles.map((file) => (
          <div
            key={file.id}
            className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-all border border-gray-200 ${cardSize} flex flex-col`}
          >
            <div className="flex-1 p-4 flex flex-col items-center justify-center">
              <div className="text-6xl mb-2">{getFileIcon(file.file_type)}</div>
              <h4 className={`text-sm font-semibold text-center mb-2 line-clamp-2 ${isArabic ? 'font-cairo' : ''}`}>
                {file.file_name}
              </h4>
              {size === 'large' && (
                <div className="text-xs text-gray-500 text-center space-y-1">
                  <p>{file.teacher && (isArabic ? file.teacher.name_ar : file.teacher.name_en)}</p>
                  <p>{file.grade && (isArabic ? file.grade.name_ar : file.grade.name_en)} - {file.subject && (isArabic ? file.subject.name_ar : file.subject.name_en)}</p>
                  {file.file_size && <p>{formatFileSize(file.file_size)}</p>}
                </div>
              )}
            </div>
            <div className="p-3 border-t border-gray-200 flex justify-center gap-2">
              {deleteConfirm === file.id ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDelete(file.id)}
                    className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    {t('common.confirm')}
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => handleDownload(file.id)}
                    className="px-3 py-1 text-xs bg-school-green text-white rounded hover:bg-school-dark-green transition-colors"
                  >
                    {t('myFiles.download')}
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(file.id)}
                    className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  >
                    {t('admin.files.delete')}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderListView = () => {
    return (
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-school-gray">
            <tr>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('myFiles.file')}
              </th>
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
                {t('myFiles.type')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('myFiles.size')}
              </th>
              <th className={`px-6 py-3 text-left text-sm font-semibold ${isArabic ? 'font-cairo' : ''}`}>
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredFiles.map((file) => (
              <tr key={file.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{getFileIcon(file.file_type)}</span>
                    <span className={isArabic ? 'font-cairo' : ''} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{file.file_name}</span>
                  </div>
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {file.teacher ? (isArabic ? file.teacher.name_ar : file.teacher.name_en) : '-'}
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {file.grade ? (isArabic ? file.grade.name_ar : file.grade.name_en) : '-'}
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {file.subject ? (isArabic ? file.subject.name_ar : file.subject.name_en) : '-'}
                </td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{file.file_type}</td>
                <td className={`px-6 py-4 text-left text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>{formatFileSize(file.file_size)}</td>
                <td className={`px-6 py-4 text-left ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                  {deleteConfirm === file.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDelete(file.id)}
                        className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        {t('common.confirm')}
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                      >
                        {t('common.cancel')}
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownload(file.id)}
                        className="px-3 py-1 text-sm bg-school-green text-white rounded hover:bg-school-dark-green transition-colors"
                      >
                        {t('myFiles.download')}
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(file.id)}
                        className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                      >
                        {t('admin.files.delete')}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className={`text-3xl font-bold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
          {t('admin.files.title')} ({total})
        </h2>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-md">
          <button
            onClick={() => setViewMode('grid-large')}
            className={`px-3 py-2 rounded transition-colors ${viewMode === 'grid-large'
              ? 'bg-school-green text-white'
              : 'text-gray-600 hover:bg-gray-100'
              }`}
            title={t('myFiles.largeGrid') || 'Large Grid'}
          >
            <span className="text-lg">⊞</span>
          </button>
          <button
            onClick={() => setViewMode('grid-small')}
            className={`px-3 py-2 rounded transition-colors ${viewMode === 'grid-small'
              ? 'bg-school-green text-white'
              : 'text-gray-600 hover:bg-gray-100'
              }`}
            title={t('myFiles.smallGrid') || 'Small Grid'}
          >
            <span className="text-lg">⊡</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-2 rounded transition-colors ${viewMode === 'list'
              ? 'bg-school-green text-white'
              : 'text-gray-600 hover:bg-gray-100'
              }`}
            title={t('myFiles.listView') || 'List View'}
          >
            <span className="text-lg">☰</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-semibold text-school-dark-green ${isArabic ? 'font-cairo' : ''}`}>
            {t('admin.files.filters')}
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.mappings.teacher')}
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
              {t('admin.mappings.grade')}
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
              {t('admin.mappings.subject')}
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
          <div>
            <label className={`block text-sm font-semibold mb-2 ${isArabic ? 'font-cairo' : ''}`}>
              {t('admin.files.fileType')}
            </label>
            <select
              value={filterFileType}
              onChange={(e) => setFilterFileType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-green focus:border-transparent"
            >
              <option value="">{t('common.all')}</option>
              <option value="pdf">PDF</option>
              <option value="video">{t('fileTypes.video')}</option>
              <option value="image">{t('fileTypes.image')}</option>
              <option value="exam">{t('fileTypes.exam')}</option>
              <option value="worksheet">{t('fileTypes.worksheet')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Files Display */}
      {filteredFiles.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="flex flex-col items-center gap-2">
            <span className="text-6xl">📁</span>
            <p className={`text-gray-500 ${isArabic ? 'font-cairo' : ''}`}>
              {hasActiveFilters
                ? t('admin.files.noFilesMatch')
                : (t('myFiles.empty') || 'No files found')}
            </p>
          </div>
        </div>
      ) : (
        <>
          {viewMode === 'list' && renderListView()}
          {viewMode === 'grid-large' && renderGridView('large')}
          {viewMode === 'grid-small' && renderGridView('small')}
        </>
      )}
      {lastPage > 1 && (
        <div className="flex items-center justify-between px-6 py-4 bg-white rounded-xl shadow-md">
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
  );
};

export default FilesPage;
