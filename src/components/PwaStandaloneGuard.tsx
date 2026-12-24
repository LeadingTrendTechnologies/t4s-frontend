import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import LoadingScreen from 'src/components/LoadingScreen';
import useAuth from 'src/hooks/useAuth';
import usePermissions from 'src/hooks/usePermissions';
import {
  isStandaloneAllowedPath,
  isStandaloneDisplay,
  isStandaloneShopPath,
} from 'src/utils/pwaDisplay';

type Props = {
  children: ReactNode;
};

export default function PwaStandaloneGuard({ children }: Props) {
  const { pathname } = useLocation();
  const { isAuthenticated, isInitialized } = useAuth();
  const { isDirector, homePath } = usePermissions();

  if (!isStandaloneDisplay()) {
    return <>{children}</>;
  }

  if (isStandaloneShopPath(pathname)) {
    if (!isInitialized) {
      return <LoadingScreen />;
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (isDirector) {
      return <Navigate to={homePath} replace />;
    }

    return <>{children}</>;
  }

  if (isStandaloneAllowedPath(pathname)) {
    const path = pathname.replace(/\/$/, '') || '/';
    if (path === '/login' && !isInitialized) {
      return <LoadingScreen />;
    }

    return <>{children}</>;
  }

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  return <Navigate to={isAuthenticated ? homePath : '/login'} replace />;
}
