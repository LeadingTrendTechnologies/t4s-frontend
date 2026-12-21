import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { PATH_DASHBOARD, PATH_PAGE } from 'src/routes/paths';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { useNavConfig } from './NavConfig';

const permissionState = vi.hoisted(() => ({
  isDirector: false,
}));

const standaloneState = vi.hoisted(() => ({
  standalone: false,
}));

const unreadState = vi.hoisted(() => ({
  count: 0,
}));

vi.mock('src/hooks/usePermissions', () => ({
  default: () => permissionState,
}));

vi.mock('src/utils/pwaDisplay', () => ({
  isStandaloneDisplay: () => standaloneState.standalone,
}));

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>(
    'src/hooks/useQueryHook'
  );
  return { ...actual, useGetData: vi.fn() };
});

const flattenPaths = (config: ReturnType<typeof useNavConfig>) =>
  config.flatMap((group) => group.items.map((item) => item.path));

describe('useNavConfig', () => {
  beforeEach(() => {
    permissionState.isDirector = false;
    standaloneState.standalone = false;
    unreadState.count = 0;
    vi.mocked(useGetData).mockImplementation((key) => {
      if (key === QueryKey.contactUnreadCount) {
        return { data: { count: unreadState.count } } as ReturnType<typeof useGetData>;
      }
      return { data: undefined } as ReturnType<typeof useGetData>;
    });
  });

  it('useNavConfig_browserAdmin_omitsShop', () => {
    const { result } = renderHook(() => useNavConfig());

    expect(flattenPaths(result.current)).not.toContain(PATH_PAGE.shop);
    expect(flattenPaths(result.current)).toContain(PATH_DASHBOARD.contact.list);
    expect(result.current.find((group) => group.subheader === 'general')?.items.map((item) => item.path)).toContain(
      PATH_DASHBOARD.contact.list
    );
    expect(
      result.current.find((group) => group.subheader === 'management')?.items.map((item) => item.path)
    ).not.toContain(PATH_DASHBOARD.contact.list);
  });

  it('useNavConfig_standaloneAdmin_includesShop', () => {
    standaloneState.standalone = true;

    const { result } = renderHook(() => useNavConfig());

    expect(flattenPaths(result.current)).toContain(PATH_PAGE.shop);
  });

  it('useNavConfig_standaloneDirector_omitsShop', () => {
    standaloneState.standalone = true;
    permissionState.isDirector = true;

    const { result } = renderHook(() => useNavConfig());

    expect(flattenPaths(result.current)).toEqual([PATH_DASHBOARD.transaction.list]);
  });

  it('useNavConfig_unreadContacts_showsBadge', () => {
    unreadState.count = 2;

    const { result } = renderHook(() => useNavConfig());
    const contacts = result.current
      .flatMap((group) => group.items)
      .find((item) => item.path === PATH_DASHBOARD.contact.list);

    expect(contacts?.info).toBeTruthy();
  });

  it('useNavConfig_unreadContacts_pollsInbox', () => {
    renderHook(() => useNavConfig());

    expect(useGetData).toHaveBeenCalledWith(
      QueryKey.contactUnreadCount,
      expect.any(Function),
      expect.objectContaining({ enabled: true, refetchOnMount: true, refetchInterval: 20000 })
    );
  });
});
