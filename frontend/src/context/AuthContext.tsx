import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, LoginRequest, LoginResponse } from '../services/api';

interface AuthContextType {
  teacher: LoginResponse['teacher'] | null;
  token: string | null;
  login: (data: LoginRequest) => Promise<void>;
  setTeacherData: (teacherData: LoginResponse['teacher'], token: string) => void;
  logout: () => void;
  updateTeacher: (teacherData: LoginResponse['teacher']) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [teacher, setTeacher] = useState<LoginResponse['teacher'] | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    const storedTeacher = localStorage.getItem('teacher');
    
    if (storedToken && storedTeacher) {
      setToken(storedToken);
      setTeacher(JSON.parse(storedTeacher));
    }
  }, []);

  const login = async (data: LoginRequest) => {
    const response = await authApi.login(data);
    setToken(response.token);
    setTeacher(response.teacher);
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('teacher', JSON.stringify(response.teacher));
  };

  const setTeacherData = (teacherData: LoginResponse['teacher'], token: string) => {
    setToken(token);
    setTeacher(teacherData);
    localStorage.setItem('auth_token', token);
    localStorage.setItem('teacher', JSON.stringify(teacherData));
  };

  const logout = () => {
    setToken(null);
    setTeacher(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('teacher');
  };

  const updateTeacher = (teacherData: LoginResponse['teacher']) => {
    setTeacher(teacherData);
    localStorage.setItem('teacher', JSON.stringify(teacherData));
  };

  return (
    <AuthContext.Provider
      value={{
        teacher,
        token,
        login,
        setTeacherData,
        logout,
        updateTeacher,
        isAuthenticated: !!token && !!teacher,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

