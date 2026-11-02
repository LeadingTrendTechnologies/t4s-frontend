import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
// hooks
import usePermissions from '../hooks/usePermissions';
// routes
import { PATH_DASHBOARD } from '../routes/paths';
// pages
import Page403 from '../pages/Page403';

// ----------------------------------------------------------------------

type AdminAccessGuardProps = {
  children: ReactNode;
};

export default function AdminAccessGuard({ children }: AdminAccessGuardProps) {
  const { pathname } = useLocation();
  const { hasGroup, canAccessAdminPath } = usePermissions();

  if (!hasGroup) {
    return <Page403 />;
  }

  if (!canAccessAdminPath(pathname)) {
    return <Navigate to={PATH_DASHBOARD.transaction.list} replace />;
  }

  return <>{children}</>;
}
