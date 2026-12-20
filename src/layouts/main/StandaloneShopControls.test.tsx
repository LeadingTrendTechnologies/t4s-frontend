import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { SnackbarProvider } from 'notistack';
import { vi } from 'vitest';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { buildShoppingContext } from 'src/test/shoppingFixtures';
import StandaloneShopControls from './StandaloneShopControls';

const renderControls = (path: string, context = buildShoppingContext()) =>
  render(
    <SnackbarProvider>
      <MemoryRouter initialEntries={[path]}>
        <ShoppingContext.Provider value={context}>
          <StandaloneShopControls />
        </ShoppingContext.Provider>
      </MemoryRouter>
    </SnackbarProvider>
  );

describe('StandaloneShopControls', () => {
  it('StandaloneShopControls_shopWithHiddenScanner_showsAdminTimerAndScan', async () => {
    const toggleScanner = vi.fn();
    const user = userEvent.setup();

    renderControls(
      '/shop',
      buildShoppingContext({
        timer: new Date(Date.now() + 60_000).toISOString(),
        showScanner: false,
        toggleScanner,
      })
    );

    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin');
    expect(screen.getByLabelText(/Time remaining/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Scan bin' }));
    expect(toggleScanner).toHaveBeenCalledWith(true);
  });

  it('StandaloneShopControls_checkoutSuccess_showsAdminOnly', () => {
    renderControls('/checkout-success');

    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin');
    expect(screen.queryByRole('button', { name: 'Scan bin' })).not.toBeInTheDocument();
  });
});
