import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import storageKeys from 'src/constants/storageKeys';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { buildBinItem, buildShopper, buildShoppingContext } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import CheckoutSuccess from './index';

const standaloneState = vi.hoisted(() => ({
  standalone: false,
}));

vi.mock('src/utils/pwaDisplay', async () => {
  const actual = await vi.importActual<typeof import('src/utils/pwaDisplay')>('src/utils/pwaDisplay');
  return {
    ...actual,
    isStandaloneDisplay: () => standaloneState.standalone,
  };
});

const navigate = vi.hoisted(() => vi.fn());

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return { ...actual, useNavigate: () => navigate };
});

const storeCheckout = () => {
  localStorage.setItem(
    storageKeys.checkoutInfo,
    JSON.stringify({
      shopper: buildShopper({ shopperId: 'AB12' }),
      items: [
        buildBinItem({ _id: 'item-zebra', name: 'Zebra', quantity: 1 }),
        buildBinItem({ _id: 'item-apple', name: 'Apple', quantity: 2 }),
      ],
    })
  );
};

const renderCheckoutSuccess = () => {
  const clearShoppingData = vi.fn();

  render(
    <HelmetProvider>
      <ShoppingContext.Provider value={buildShoppingContext({ clearShoppingData })}>
        <CheckoutSuccess />
      </ShoppingContext.Provider>
    </HelmetProvider>
  );

  return { clearShoppingData };
};

describe('CheckoutSuccess', () => {
  beforeEach(() => {
    navigate.mockReset();
    standaloneState.standalone = false;
  });

  it('CheckoutSuccess_storedCheckout_showsReceipt', async () => {
    storeCheckout();
    renderCheckoutSuccess();

    expect(await screen.findByText('checkoutSuccess:title')).toBeInTheDocument();
    expect(screen.getByText('checkoutSuccess:nextSteps')).toBeInTheDocument();
    expect(screen.getByText('checkoutSuccess:receipt')).toBeInTheDocument();
    expect(screen.getByText('checkoutSuccess:totalItems')).toBeInTheDocument();

    const itemNames = screen.getAllByText(/^(Apple|Zebra)$/);
    expect(itemNames[0]).toHaveTextContent('Apple');
    expect(itemNames[1]).toHaveTextContent('Zebra');
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'checkoutSuccess:feedBack.rateApp' })).toBeInTheDocument();
  });

  it('CheckoutSuccess_storedCheckout_clearsShoppingData', async () => {
    storeCheckout();
    const { clearShoppingData } = renderCheckoutSuccess();

    await screen.findByText('checkoutSuccess:title');
    expect(clearShoppingData).toHaveBeenCalledTimes(1);
  });

  it('CheckoutSuccess_missingCheckout_showsEmptyState', () => {
    renderCheckoutSuccess();

    expect(screen.getByText('checkoutSuccess:noInfoAvailable')).toBeInTheDocument();
    expect(screen.getByText('checkoutSuccess:noInfoMessage')).toBeInTheDocument();
    expect(screen.getByText('checkoutSuccess:notifyWorker')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'checkoutSuccess:shopNow' })).toBeInTheDocument();
    expect(screen.queryByText('checkoutSuccess:receipt')).not.toBeInTheDocument();
  });

  it('CheckoutSuccess_missingCheckout_leavesShoppingData', async () => {
    const { clearShoppingData } = renderCheckoutSuccess();

    await screen.findByText('checkoutSuccess:noInfoAvailable');
    expect(clearShoppingData).not.toHaveBeenCalled();
  });

  it('CheckoutSuccess_shopNow_navigatesToShop', async () => {
    renderCheckoutSuccess();

    await userEvent.click(screen.getByRole('button', { name: 'checkoutSuccess:shopNow' }));

    expect(navigate).toHaveBeenCalledWith('/shop', { replace: true });
  });

  it('CheckoutSuccess_standaloneReceipt_showsAdminAndShopAgain', async () => {
    standaloneState.standalone = true;
    storeCheckout();
    renderCheckoutSuccess();

    expect(await screen.findByRole('button', { name: 'checkoutSuccess:backToAdmin' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'checkoutSuccess:shopAgain' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'checkoutSuccess:backToAdmin' }));
    expect(navigate).toHaveBeenCalledWith('/admin', { replace: true });
  });

  it('CheckoutSuccess_browserReceipt_hidesStandaloneActions', async () => {
    storeCheckout();
    renderCheckoutSuccess();

    await screen.findByText('checkoutSuccess:title');
    expect(screen.queryByRole('button', { name: 'checkoutSuccess:backToAdmin' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'checkoutSuccess:shopAgain' })).not.toBeInTheDocument();
  });
});
