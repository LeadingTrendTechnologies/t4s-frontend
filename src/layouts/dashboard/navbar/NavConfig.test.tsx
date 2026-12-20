import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { PATH_DASHBOARD, PATH_PAGE } from 'src/routes/paths';
import { useNavConfig } from './NavConfig';

const permissionState = vi.hoisted(() => ({
  isDirector: false,
}));

const standaloneState = vi.hoisted(() => ({
  standalone: false,
}));

vi.mock('src/hooks/usePermissions', () => ({
  default: () => permissionState,
}));

vi.mock('src/utils/pwaDisplay', () => ({
  isStandaloneDisplay: () => standaloneState.standalone,
}));

const flattenPaths = (config: ReturnType<typeof useNavConfig>) =>
  config.flatMap((group) => group.items.map((item) => item.path));

describe('useNavConfig', () => {
  beforeEach(() => {
    permissionState.isDirector = false;
    standaloneState.standalone = false;
  });

  it('useNavConfig_browserAdmin_omitsShop', () => {
    const { result } = renderHook(() => useNavConfig());

    expect(flattenPaths(result.current)).not.toContain(PATH_PAGE.shop);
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
});
