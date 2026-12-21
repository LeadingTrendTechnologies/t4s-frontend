import { render } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import { ShoppingProvider } from 'src/contexts/ShoppingContext';
import storageKeys from 'src/constants/storageKeys';
import 'src/test/registerMocks';
import { enqueueSnackbar } from 'src/test/registerMocks';
import { vi } from 'vitest';
import PwaUpdatePrompt from './PwaUpdatePrompt';

const registerSW = vi.hoisted(() => vi.fn());
const updateServiceWorker = vi.hoisted(() => vi.fn());
const standaloneState = vi.hoisted(() => ({
  standalone: true,
}));

vi.mock('virtual:pwa-register', () => ({
  registerSW,
}));

vi.mock('src/utils/pwaDisplay', async () => {
  const actual = await vi.importActual<typeof import('src/utils/pwaDisplay')>('src/utils/pwaDisplay');
  return {
    ...actual,
    isStandaloneDisplay: () => standaloneState.standalone,
  };
});

const renderPrompt = () =>
  render(
    <SnackbarProvider>
      <ShoppingProvider>
        <PwaUpdatePrompt />
      </ShoppingProvider>
    </SnackbarProvider>
  );

const setActiveShopTimer = () => {
  localStorage.setItem(
    storageKeys.timer,
    JSON.stringify(new Date(Date.now() + 60_000).toISOString())
  );
};

describe('PwaUpdatePrompt', () => {
  beforeEach(() => {
    localStorage.removeItem(storageKeys.timer);
    standaloneState.standalone = true;
    registerSW.mockReset();
    updateServiceWorker.mockReset();
    enqueueSnackbar.mockReset();
    registerSW.mockImplementation((options?: { onNeedRefresh?: () => void }) => {
      options?.onNeedRefresh?.();
      return updateServiceWorker;
    });
  });

  it('PwaUpdatePrompt_needRefresh_showsReloadSnackbar', () => {
    renderPrompt();

    expect(enqueueSnackbar).toHaveBeenCalledWith(
      'common:pwa.updateAvailable',
      expect.objectContaining({ persist: true, variant: 'info' })
    );
    expect(updateServiceWorker).not.toHaveBeenCalled();
  });

  it('PwaUpdatePrompt_activeShopTimer_holdsReloadSnackbar', () => {
    setActiveShopTimer();

    renderPrompt();

    expect(enqueueSnackbar).not.toHaveBeenCalled();
    expect(updateServiceWorker).not.toHaveBeenCalled();
  });

  it('PwaUpdatePrompt_websiteNeedRefresh_appliesUpdateWithoutSnackbar', () => {
    standaloneState.standalone = false;

    renderPrompt();

    expect(enqueueSnackbar).not.toHaveBeenCalled();
    expect(updateServiceWorker).toHaveBeenCalledWith(true);
  });

  it('PwaUpdatePrompt_websiteActiveShopTimer_holdsSilentUpdate', () => {
    standaloneState.standalone = false;
    setActiveShopTimer();

    renderPrompt();

    expect(enqueueSnackbar).not.toHaveBeenCalled();
    expect(updateServiceWorker).not.toHaveBeenCalled();
  });
});
