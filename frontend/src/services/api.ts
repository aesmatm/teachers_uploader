import axios from 'axios';

/**
 * Single source of truth:
 * All API traffic goes through Nginx → /api
 */
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
});

/**
 * Attach auth token if exists
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/**
 * Handle auth expiration globally
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('teacher');

      /**
       * IMPORTANT:
       * Dashboard runs under /dashboard
       */
      window.location.href = '/dashboard/login';
    }

    return Promise.reject(error);
  }
);

/* ===========================
   Types
=========================== */

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  teacher: {
    id: number;
    name_en: string;
    name_ar: string;
    username: string;
    email: string;
    avatar?: string | null;
  };
}

export interface Grade {
  id: number;
  code: string;
  name_en: string;
  name_ar: string;
}

export interface Subject {
  id: number;
  code: string;
  name_en: string;
  name_ar: string;
}

export interface File {
  id: number;
  teacher_id: number;
  subject_id: number;
  grade_id: number;
  file_type: 'pdf' | 'video' | 'image' | 'exam' | 'worksheet';
  file_name: string;
  file_path: string;
  file_size: number;
  created_at: string;
  grade?: Grade;
  subject?: Subject;
}

export interface PaginationMeta {
  total: number;
  current_page: number;
  last_page: number;
  per_page: number;
}

export interface TeacherFilesPageResponse {
  data: File[];
  meta: PaginationMeta;
}

export interface TeacherFilesStats {
  files_count: number;
  subjects_count: number;
  grades_count: number;
  last_activity_at?: string | null;
  subjects?: Array<{ id: number; name_en: string; name_ar: string }>;
  grades?: Array<{ id: number; name_en: string; name_ar: string }>;
}

/* ===========================
   APIs
=========================== */

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/teacher/login', data);
    return response.data;
  },
};

export const gradesApi = {
  getAll: async (): Promise<Grade[]> => {
    const response = await api.get<Grade[]>('/grades');
    return response.data;
  },
  getSubjects: async (gradeId: number): Promise<Subject[]> => {
    const response = await api.get<Subject[]>(`/grades/${gradeId}/subjects`);
    return response.data;
  },
};

export const subjectsApi = {
  getTeachers: async (subjectId: number) => {
    const response = await api.get(`/subjects/${subjectId}/teachers`);
    return response.data;
  },
};

export const filesApi = {
  upload: async (formData: FormData): Promise<File> => {
    const response = await api.post<File>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getTeacherFilesPage: async (
    teacherId: number,
    params?: Record<string, unknown>
  ): Promise<TeacherFilesPageResponse> => {
    const response = await api.get<TeacherFilesPageResponse>(
      `/teachers/${teacherId}/files`,
      { params }
    );
    return response.data;
  },

  getTeacherFiles: async (teacherId: number): Promise<File[]> => {
    const response = await api.get<TeacherFilesPageResponse>(
      `/teachers/${teacherId}/files`,
      { params: { page: 1, per_page: 200 } }
    );
    return response.data.data;
  },

  getTeacherStats: async (teacherId: number): Promise<TeacherFilesStats> => {
    const response = await api.get<{ data: TeacherFilesStats }>(
      `/teachers/${teacherId}/files/stats`
    );
    return response.data.data;
  },

  getFileViewUrl: (fileId: number): string => {
    const token = localStorage.getItem('auth_token');
    return `/api/files/${fileId}/view?token=${token}`;
  },

  getFileDownloadUrl: (fileId: number): string => {
    const token = localStorage.getItem('auth_token');
    return `/api/files/${fileId}/download?token=${token}`;
  },

  delete: async (fileId: number): Promise<void> => {
    await api.delete(`/files/${fileId}`);
  },
};

export const profileApi = {
  updateAvatar: async (
    avatarFile: globalThis.File
  ): Promise<{ message: string; avatar: string; teacher: LoginResponse['teacher'] }> => {
    const formData = new FormData();
    formData.append('avatar', avatarFile);

    const response = await api.post('/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  updatePassword: async (
    currentPassword: string,
    newPassword: string,
    newPasswordConfirmation: string
  ): Promise<{ message: string }> => {
    const response = await api.post('/profile/password', {
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: newPasswordConfirmation,
    });
    return response.data;
  },
};

export default api;
