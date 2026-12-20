import { render } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import { ShoppingProvider } from 'src/contexts/ShoppingContext';
import storageKeys from 'src/constants/storageKeys';
import 'src/test/registerMocks';
import { enqueueSnackbar } from 'src/test/registerMocks';
import { vi } from 'vitest';
import PwaUpdatePrompt from './PwaUpdatePrompt';

const registerSW = vi.hoisted(() => vi.fn());

vi.mock('virtual:pwa-register', () => ({
  registerSW,
}));

const renderPrompt = () =>
  render(
    <SnackbarProvider>
      <ShoppingProvider>
        <PwaUpdatePrompt />
      </ShoppingProvider>
    </SnackbarProvider>
  );

describe('PwaUpdatePrompt', () => {
  beforeEach(() => {
    registerSW.mockReset();
    enqueueSnackbar.mockReset();
    registerSW.mockImplementation((options?: { onNeedRefresh?: () => void }) => {
      options?.onNeedRefresh?.();
      return vi.fn();
    });
  });

  it('PwaUpdatePrompt_needRefresh_showsReloadSnackbar', () => {
    renderPrompt();

    expect(enqueueSnackbar).toHaveBeenCalledWith(
      'common:pwa.updateAvailable',
      expect.objectContaining({ persist: true, variant: 'info' })
    );
  });

  it('PwaUpdatePrompt_activeShopTimer_holdsReloadSnackbar', () => {
    localStorage.setItem(
      storageKeys.timer,
      JSON.stringify(new Date(Date.now() + 60_000).toISOString())
    );

    renderPrompt();

    expect(enqueueSnackbar).not.toHaveBeenCalled();
  });
});
