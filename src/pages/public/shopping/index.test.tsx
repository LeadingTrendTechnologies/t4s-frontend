import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import storageKeys from 'src/constants/storageKeys';
import { ShoppingProvider } from 'src/contexts/ShoppingContext';
import { CHECKOUT_TIME_MESSAGE } from 'src/hooks/useCountdown';
import { enqueueSnackbar } from 'src/test/registerMocks';
import { buildShopper } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import { loadShoppingContainer } from './loadShoppingContainer';
import Shopping from './index';

vi.mock('html5-qrcode', () => ({
  Html5Qrcode: class {
    start() {
      return Promise.resolve();
    }

    stop() {
      return Promise.resolve();
    }
  },
}));

const renderShoppingPage = () =>
  render(
    <HelmetProvider>
      <ShoppingProvider>
        <Shopping />
      </ShoppingProvider>
    </HelmetProvider>
  );

describe('Shopping', () => {
  beforeAll(async () => {
    await loadShoppingContainer();
  }, 20000);

  it('Shopping_noShopper_showsCodeEntry', () => {
    renderShoppingPage();

    expect(
      screen.getByRole('button', { name: 'shopping:userInfo.userCode.verify' })
    ).toBeInTheDocument();
  });

  it('Shopping_storedShopper_showsScanner', async () => {
    localStorage.setItem(storageKeys.shopper, JSON.stringify(buildShopper()));
    renderShoppingPage();

    expect(
      await screen.findByText('shopping:scanBin.scanCode', undefined, { timeout: 10000 })
    ).toBeInTheDocument();
    expect(screen.getByTestId('qr-reader')).toBeInTheDocument();
  }, 15000);

  it('Shopping_expiredTimer_showsCartInsteadOfScanner', async () => {
    localStorage.setItem(storageKeys.shopper, JSON.stringify(buildShopper()));
    localStorage.setItem(
      storageKeys.timer,
      JSON.stringify(new Date(Date.now() - 1000).toISOString())
    );
    enqueueSnackbar.mockClear();
    renderShoppingPage();

    expect(
      await screen.findByRole(
        'button',
        { name: 'shopping:shoppingCart.quitShopping' },
        { timeout: 10000 }
      )
    ).toBeInTheDocument();
    expect(screen.getByTestId('qr-reader')).not.toBeVisible();
    expect(enqueueSnackbar).toHaveBeenCalledWith(CHECKOUT_TIME_MESSAGE, {
      variant: 'error',
      persist: true,
    });
  }, 15000);

  it('Shopping_mount_removesCheckoutInfo', async () => {
    localStorage.setItem(storageKeys.checkoutInfo, JSON.stringify({ items: [] }));
    renderShoppingPage();

    await waitFor(() => expect(localStorage.getItem(storageKeys.checkoutInfo)).toBeNull());
  });
});
