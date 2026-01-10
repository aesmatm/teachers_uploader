import axios, { AxiosInstance } from 'axios';

/**
 * Single source of truth
 * Admin API always goes through:
 * /api/admin
 */
const adminApi: AxiosInstance = axios.create({
  baseURL: '/api/admin',
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
});

/**
 * Inject admin token
 */
adminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Handle auth expiration
 */
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');

      /**
       * Admin lives under /dashboard
       */
      window.location.href = '/dashboard/admin/login';
    }

    return Promise.reject(error);
  }
);

/* ===========================
   AUTH
=========================== */

export const adminAuthApi = {
  login: (email: string, password: string) =>
    adminApi.post('/auth/login', { email, password }),
  logout: () => adminApi.post('/auth/logout'),
  me: () => adminApi.get('/auth/me'),
};

/* ===========================
   STATS
=========================== */

export const adminStatsApi = {
  getStats: () => adminApi.get('/stats'),
};

/* ===========================
   AUDIT
=========================== */

export const adminAuditApi = {
  getAll: (filters?: Record<string, unknown>) =>
    adminApi.get('/audit', { params: filters }),
};

/* ===========================
   ROLES
=========================== */

export const adminRolesApi = {
  getAll: () => adminApi.get('/roles'),
  getById: (id: number) => adminApi.get(`/roles/${id}`),
  create: (data: Record<string, unknown>) => adminApi.post('/roles', data),
  update: (id: number, data: Record<string, unknown>) =>
    adminApi.put(`/roles/${id}`, data),
  delete: (id: number) => adminApi.delete(`/roles/${id}`),
  getPermissions: (id: number) =>
    adminApi.get(`/roles/${id}/permissions`),
  updatePermissions: (id: number, permissionIds: number[]) =>
    adminApi.put(`/roles/${id}/permissions`, {
      permission_ids: permissionIds,
    }),
};

/* ===========================
   PERMISSIONS
=========================== */

export const adminPermissionsApi = {
  getAll: () => adminApi.get('/permissions'),
  getById: (id: number) => adminApi.get(`/permissions/${id}`),
  create: (data: Record<string, unknown>) =>
    adminApi.post('/permissions', data),
  update: (id: number, data: Record<string, unknown>) =>
    adminApi.put(`/permissions/${id}`, data),
  delete: (id: number) => adminApi.delete(`/permissions/${id}`),
};

/* ===========================
   ADMIN USERS
=========================== */

export const adminUsersApi = {
  getAll: (params?: Record<string, unknown>) =>
    adminApi.get('/users', { params }),
  getById: (id: number) => adminApi.get(`/users/${id}`),
  create: (data: Record<string, unknown>) =>
    adminApi.post('/users', data),
  update: (id: number, data: Record<string, unknown>) =>
    adminApi.put(`/users/${id}`, data),
  disable: (id: number, isActive: boolean) =>
    adminApi.post(`/users/${id}/disable`, { is_active: isActive }),
  resetPassword: (id: number, newPassword: string) =>
    adminApi.post(`/users/${id}/reset-password`, {
      new_password: newPassword,
    }),
  updateRoles: (id: number, roleIds: number[]) =>
    adminApi.put(`/users/${id}/roles`, { role_ids: roleIds }),
};

/* ===========================
   MAPPINGS
=========================== */

export const adminMappingsApi = {
  getAll: (params?: Record<string, unknown>) =>
    adminApi.get('/mappings/teacher-subject-grade', { params }),
  create: (data: Record<string, unknown>) =>
    adminApi.post('/mappings/teacher-subject-grade', data),
  delete: (id: number) =>
    adminApi.delete(`/mappings/teacher-subject-grade/${id}`),
};

/* ===========================
   FILES
=========================== */

export const adminFilesApi = {
  getAll: (filters?: Record<string, unknown>) =>
    adminApi.get('/files', { params: filters }),
  delete: (id: number) => adminApi.delete(`/files/${id}`),

  getFileDownloadUrl: (fileId: number): string => {
    const token = localStorage.getItem('admin_token');
    return `/api/admin/files/${fileId}/download?token=${token}`;
  },
};

/* ===========================
   TEACHERS
=========================== */

export const adminTeachersApi = {
  getAll: (params?: Record<string, unknown>) =>
    adminApi.get('/teachers', { params }),
  getById: (id: number) => adminApi.get(`/teachers/${id}`),
  create: (data: Record<string, unknown>) =>
    adminApi.post('/teachers', data),
  update: (id: number, data: Record<string, unknown>) =>
    adminApi.put(`/teachers/${id}`, data),
  delete: (id: number) => adminApi.delete(`/teachers/${id}`),
};

/* ===========================
   LOOKUPS
=========================== */

export const adminLookupsApi = {
  getTeachers: () => adminApi.get('/lookups/teachers'),
  getGrades: () => adminApi.get('/grades'),
  getSubjects: () => adminApi.get('/subjects'),
};

/* ===========================
   CLASSROOMS
=========================== */

export const adminClassroomsApi = {
  getAll: (filters?: Record<string, unknown>) =>
    adminApi.get('/classrooms', { params: filters }),
  getById: (id: number) => adminApi.get(`/classrooms/${id}`),
  create: (data: Record<string, unknown>) =>
    adminApi.post('/classrooms', data),
  update: (id: number, data: Record<string, unknown>) =>
    adminApi.put(`/classrooms/${id}`, data),
  delete: (id: number) => adminApi.delete(`/classrooms/${id}`),

  generateToken: (id: number, expiresAt?: string) =>
    adminApi.post(
      `/classrooms/${id}/tokens`,
      expiresAt ? { expires_at: expiresAt } : {}
    ),

  revokeToken: (classroomId: number, tokenId: number) =>
    adminApi.delete(
      `/classrooms/${classroomId}/tokens/${tokenId}`
    ),

  getSettings: (id: number) =>
    adminApi.get(`/classrooms/${id}/settings`),

  updateSettings: (
    id: number,
    settings: Array<Record<string, unknown>>
  ) =>
    adminApi.put(`/classrooms/${id}/settings`, { settings }),

  getAuditLogs: (id: number, filters?: Record<string, unknown>) =>
    adminApi.get(`/classrooms/${id}/audit-logs`, {
      params: filters,
    }),
};

export default adminApi;
