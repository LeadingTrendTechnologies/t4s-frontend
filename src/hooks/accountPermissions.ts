import useAuth from './useAuth';

const ASSIGNABLE_GROUPS = ['Chairman', 'Co-Chairman', 'Director'] as const;

const editableGroups: Record<string, string[]> = {
  Chairman: ['Co-Chairman', 'Director'],
  'Co-Chairman': ['Director'],
};

const assignableGroupsByCaller: Record<string, string[]> = {
  Owner: [...ASSIGNABLE_GROUPS],
  Chairman: ['Co-Chairman', 'Director'],
  'Co-Chairman': ['Director'],
};

export function canManageAccount(callerGroups: string[], targetGroups: string[]) {
  if (callerGroups.includes('Owner')) {
    return true;
  }

  return (
    targetGroups.length > 0 &&
    targetGroups.every((targetGroup) =>
      callerGroups.some((group) => editableGroups[group]?.includes(targetGroup))
    )
  );
}

export function groupsCallerCanAssign(callerGroups: string[]) {
  const allowed = new Set<string>();
  for (const group of callerGroups) {
    for (const assignable of assignableGroupsByCaller[group] ?? []) {
      allowed.add(assignable);
    }
  }

  return ASSIGNABLE_GROUPS.filter((group) => allowed.has(group));
}

export function isSameAccount(callerUsername: string, targetUsername: string) {
  return callerUsername.trim().toLowerCase() === targetUsername.trim().toLowerCase();
}

export function useAccountPermissions() {
  const { user } = useAuth();
  const callerGroups: string[] = user?.groups ?? [];
  const username = String(user?.preferred_username ?? '');

  return {
    callerGroups,
    username,
    assignableGroups: groupsCallerCanAssign(callerGroups),
    canEditAccount(account: { groups: string[] }) {
      return canManageAccount(callerGroups, account.groups);
    },
    canDeleteAccount(account: { username: string; groups: string[] }) {
      return (
        canManageAccount(callerGroups, account.groups) && !isSameAccount(username, account.username)
      );
    },
  };
}
