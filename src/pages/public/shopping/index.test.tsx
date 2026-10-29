import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import storageKeys from 'src/constants/storageKeys';
import { ShoppingProvider } from 'src/contexts/ShoppingContext';
import { buildShopper } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import Shopping from './index';

vi.mock('react-qr-reader', () => ({
  default: () => <div data-testid="qr-reader" />,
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
  it('Shopping_noShopper_showsCodeEntry', () => {
    renderShoppingPage();

    expect(
      screen.getByRole('button', { name: 'shopping:userInfo.userCode.verify' })
    ).toBeInTheDocument();
  });

  it('Shopping_storedShopper_showsScanner', async () => {
    localStorage.setItem(storageKeys.shopper, JSON.stringify(buildShopper()));
    renderShoppingPage();

    expect(await screen.findByText('shopping:scanBin.scanCode')).toBeInTheDocument();
    expect(screen.getByTestId('qr-reader')).toBeInTheDocument();
  });

  it('Shopping_mount_removesCheckoutInfo', async () => {
    localStorage.setItem(storageKeys.checkoutInfo, JSON.stringify({ items: [] }));
    renderShoppingPage();

    await waitFor(() => expect(localStorage.getItem(storageKeys.checkoutInfo)).toBeNull());
  });
});
