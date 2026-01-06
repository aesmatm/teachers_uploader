import React from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
}

const ProtectedAdminRoute: React.FC<ProtectedAdminRouteProps> = ({ children }) => {
  const { loading } = useAdminAuth();

  // Always wait for loading to complete
  if (loading) {
    return (
      <div className="min-h-screen bg-school-gray flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-school-dark-green"></div>
          <div className="text-school-dark-green">Loading...</div>
        </div>
      </div>
    );
  }

  // Don't redirect - let the page render and show errors
  // If admin is null, the page components will handle showing appropriate error messages
  return <>{children}</>;
};

export default ProtectedAdminRoute;
  