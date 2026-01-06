import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { adminAuthApi } from '../services/adminApi';

interface AdminUser {
  id: number;
  name_en: string;
  name_ar: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
  roles: Array<{
    id: number;
    code: string;
    name_en: string;
    name_ar: string;
  }>;
  permissions?: string[];
}

interface AdminAuthContextType {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  setAdminData: (adminData: AdminUser, token: string) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  refreshAdmin: () => Promise<void>;
}

export const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Only run once on mount
    if (initialized) return;
    
    const token = localStorage.getItem('admin_token');
    if (token) {
      refreshAdmin();
    } else {
      setLoading(false);
      setInitialized(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized]);

  const refreshAdmin = async () => {
    try {
      setLoading(true);
      const response = await adminAuthApi.me();
      setAdmin(response.data.admin);
      setLoading(false);
      setInitialized(true);
    } catch (error) {
      // Only clear token and admin on 401 (unauthorized)
      // For other errors (network, 500, etc.), keep the token and let the user retry
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        // 401 means token is invalid/expired - clear everything
        localStorage.removeItem('admin_token');
        setAdmin(null);
      } else {
        // For other errors, don't clear admin data - might be temporary network issue
        // Keep admin data if it exists, just mark as initialized
      }
      setLoading(false);
      setInitialized(true);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await adminAuthApi.login(email, password);
    const { token, admin: adminData } = response.data;
    localStorage.setItem('admin_token', token);
    setAdmin(adminData);
  };

  const setAdminData = (adminData: AdminUser, token: string) => {
    localStorage.setItem('admin_token', token);
    setAdmin(adminData);
    setLoading(false);
    setInitialized(true);
  };

  const logout = async () => {
    try {
      await adminAuthApi.logout();
    } catch (error) {
      // Ignore errors
    } finally {
      localStorage.removeItem('admin_token');
      setAdmin(null);
    }
  };

  const hasPermission = (permission: string): boolean => {
    if (!admin) return false;
    
    // IT_SUPER_ADMIN has all permissions
    if (admin.roles?.some(role => role.code === 'IT_SUPER_ADMIN')) {
      return true;
    }

    return admin.permissions?.includes(permission) || false;
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        login,
        setAdminData,
        logout,
        hasPermission,
        refreshAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
