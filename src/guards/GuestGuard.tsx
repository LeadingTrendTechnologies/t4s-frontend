import { ReactNode } from 'react';
import { Navigate } from 'react-router';
// hooks
import useAuth from '../hooks/useAuth';
import usePermissions from '../hooks/usePermissions';

// ----------------------------------------------------------------------

type GuestGuardProps = {
  children: ReactNode;
};

export default function GuestGuard({ children }: GuestGuardProps) {
  const { isAuthenticated } = useAuth();
  const { homePath } = usePermissions();

  if (isAuthenticated) {
    return <Navigate to={homePath} />;
  }

  return <>{children}</>;
}
