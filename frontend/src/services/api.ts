import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('teacher');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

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
  getTeacherFiles: async (teacherId: number): Promise<File[]> => {
    const response = await api.get<File[]>(`/teachers/${teacherId}/files`);
    return response.data;
  },
  getFileViewUrl: (fileId: number): string => {
    const token = localStorage.getItem('auth_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
    return `${baseUrl}/files/${fileId}/view?token=${token}`;
  },
  getFileDownloadUrl: (fileId: number): string => {
    const token = localStorage.getItem('auth_token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
    return `${baseUrl}/files/${fileId}/download?token=${token}`;
  },
  delete: async (fileId: number): Promise<void> => {
    await api.delete(`/files/${fileId}`);
  },
};

export const profileApi = {
  updateAvatar: async (avatarFile: globalThis.File): Promise<{ message: string; avatar: string; teacher: LoginResponse['teacher'] }> => {
    const formData = new FormData();
    formData.append('avatar', avatarFile);
    const response = await api.post('/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  updatePassword: async (currentPassword: string, newPassword: string, newPasswordConfirmation: string): Promise<{ message: string }> => {
    const response = await api.post('/profile/password', {
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: newPasswordConfirmation,
    });
    return response.data;
  },
};

export default api;
