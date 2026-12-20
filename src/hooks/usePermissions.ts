import { useCallback } from 'react';
// hooks
import useAuth from './useAuth';
// routes
import { PATH_DASHBOARD } from '../routes/paths';

// ----------------------------------------------------------------------

export const DIRECTOR_GROUPS = ['Director', 'Directors'];

const usePermissions = () => {
  const { user } = useAuth();

  const groups: string[] = user?.groups ?? [];
  const hasGroup = groups.length > 0;
  const isDirector = groups.some((group) => DIRECTOR_GROUPS.includes(group));

  const canAccessAdminPath = useCallback(
    (pathname: string) => !isDirector || pathname.startsWith(PATH_DASHBOARD.transaction.root),
    [isDirector]
  );

  const homePath = isDirector ? PATH_DASHBOARD.transaction.list : PATH_DASHBOARD.root;

  return { hasGroup, isDirector, canAccessAdminPath, homePath };
};

export default usePermissions;
