import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const adminApi: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/admin`,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor to inject admin token
adminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
// No automatic redirects - let components handle errors
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    // Just remove token on 401, but don't redirect
    // Components will handle displaying errors
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
    }
    return Promise.reject(error);
  }
);

// Auth
export const adminAuthApi = {
  login: (email: string, password: string) =>
    adminApi.post('/auth/login', { email, password }),
  logout: () => adminApi.post('/auth/logout'),
  me: () => adminApi.get('/auth/me'),
};

// Stats
export const adminStatsApi = {
  getStats: () => adminApi.get('/stats'),
};

// Audit
export const adminAuditApi = {
  getAll: (filters?: Record<string, unknown>) => adminApi.get('/audit', { params: filters }),
};

// Roles
export const adminRolesApi = {
  getAll: () => adminApi.get('/roles'),
  getById: (id: number) => adminApi.get(`/roles/${id}`),
  create: (data: Record<string, unknown>) => adminApi.post('/roles', data),
  update: (id: number, data: Record<string, unknown>) => adminApi.put(`/roles/${id}`, data),
  delete: (id: number) => adminApi.delete(`/roles/${id}`),
  getPermissions: (id: number) => adminApi.get(`/roles/${id}/permissions`),
  updatePermissions: (id: number, permissionIds: number[]) =>
    adminApi.put(`/roles/${id}/permissions`, { permission_ids: permissionIds }),
};

// Permissions
export const adminPermissionsApi = {
  getAll: () => adminApi.get('/permissions'),
  getById: (id: number) => adminApi.get(`/permissions/${id}`),
  create: (data: Record<string, unknown>) => adminApi.post('/permissions', data),
  update: (id: number, data: Record<string, unknown>) => adminApi.put(`/permissions/${id}`, data),
  delete: (id: number) => adminApi.delete(`/permissions/${id}`),
};

// Admin Users
export const adminUsersApi = {
  getAll: () => adminApi.get('/users'),
  getById: (id: number) => adminApi.get(`/users/${id}`),
  create: (data: Record<string, unknown>) => adminApi.post('/users', data),
  update: (id: number, data: Record<string, unknown>) => adminApi.put(`/users/${id}`, data),
  disable: (id: number, isActive: boolean) =>
    adminApi.post(`/users/${id}/disable`, { is_active: isActive }),
  resetPassword: (id: number, newPassword: string) =>
    adminApi.post(`/users/${id}/reset-password`, { new_password: newPassword }),
  updateRoles: (id: number, roleIds: number[]) =>
    adminApi.put(`/users/${id}/roles`, { role_ids: roleIds }),
};

// Mappings
export const adminMappingsApi = {
  getAll: () => adminApi.get('/mappings/teacher-subject-grade'),
  create: (data: Record<string, unknown>) => adminApi.post('/mappings/teacher-subject-grade', data),
  delete: (id: number) => adminApi.delete(`/mappings/teacher-subject-grade/${id}`),
};

// Files
export const adminFilesApi = {
  getAll: (filters?: Record<string, unknown>) => adminApi.get('/files', { params: filters }),
  delete: (id: number) => adminApi.delete(`/files/${id}`),
  getFileDownloadUrl: (fileId: number): string => {
    const token = localStorage.getItem('admin_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
    return `${baseUrl}/admin/files/${fileId}/download?token=${token}`;
  },
};

// Teachers
export const adminTeachersApi = {
  getAll: () => adminApi.get('/teachers'),
  getById: (id: number) => adminApi.get(`/teachers/${id}`),
  create: (data: Record<string, unknown>) => adminApi.post('/teachers', data),
  update: (id: number, data: Record<string, unknown>) => adminApi.put(`/teachers/${id}`, data),
  delete: (id: number) => adminApi.delete(`/teachers/${id}`),
};

// Lookups
export const adminLookupsApi = {
  getTeachers: () => adminApi.get('/lookups/teachers'),
  getGrades: () => adminApi.get('/grades'),
  getSubjects: () => adminApi.get('/subjects'),
};

// Classrooms
export const adminClassroomsApi = {
  getAll: (filters?: Record<string, unknown>) => adminApi.get('/classrooms', { params: filters }),
  getById: (id: number) => adminApi.get(`/classrooms/${id}`),
  create: (data: Record<string, unknown>) => adminApi.post('/classrooms', data),
  update: (id: number, data: Record<string, unknown>) => adminApi.put(`/classrooms/${id}`, data),
  delete: (id: number) => adminApi.delete(`/classrooms/${id}`),
  generateToken: (id: number, expiresAt?: string) => 
    adminApi.post(`/classrooms/${id}/tokens`, expiresAt ? { expires_at: expiresAt } : {}),
  revokeToken: (classroomId: number, tokenId: number) => 
    adminApi.delete(`/classrooms/${classroomId}/tokens/${tokenId}`),
  getSettings: (id: number) => adminApi.get(`/classrooms/${id}/settings`),
  updateSettings: (id: number, settings: Array<Record<string, unknown>>) => 
    adminApi.put(`/classrooms/${id}/settings`, { settings }),
  getAuditLogs: (id: number, filters?: Record<string, unknown>) => 
    adminApi.get(`/classrooms/${id}/audit-logs`, { params: filters }),
};

export default adminApi;
