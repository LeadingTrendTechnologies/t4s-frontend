import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryStatus } from 'src/@types/QueryStatus';
import storageKeys from 'src/constants/storageKeys';
import { ShoppingProvider } from 'src/contexts/ShoppingContext';
import { useMutateData } from 'src/hooks/useQueryHook';
import { enqueueSnackbar } from 'src/test/registerMocks';
import { buildBinItem, buildShopper } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import { CartDisplay } from './CartDisplay';

const navigate = vi.hoisted(() => vi.fn());
const mutateAsync = vi.hoisted(() => vi.fn());

vi.mock('src/components/Iconify', () => ({
  default: ({ onClick }: { onClick?: () => void }) => (
    <span role="button" aria-label="remove item" onClick={onClick} />
  ),
}));

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return { ...actual, useNavigate: () => navigate };
});

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>('src/hooks/useQueryHook');
  return { ...actual, useMutateData: vi.fn() };
});

const renderCart = (items = [buildBinItem({ name: 'Alpha', bin: 'A1' }), buildBinItem({ name: 'Beta', bin: 'B2' })]) => {
  localStorage.setItem(storageKeys.cart, JSON.stringify(items));
  localStorage.setItem(storageKeys.shopper, JSON.stringify(buildShopper()));
  return render(
    <ShoppingProvider>
      <CartDisplay />
    </ShoppingProvider>
  );
};

describe('CartDisplay', () => {
  beforeEach(() => {
    navigate.mockReset();
    mutateAsync.mockReset();
    vi.mocked(useMutateData).mockReturnValue({
      mutateAsync,
      isLoading: false,
      status: QueryStatus.idle,
    } as ReturnType<typeof useMutateData>);
  });

  it('deleteItem_oneOfTwoBins_removesOnlyThatBin', async () => {
    renderCart();

    await screen.findByText('Alpha');
    await userEvent.click(screen.getAllByRole('button', { name: 'remove item' })[0]);

    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.getByText(/B2/)).toBeInTheDocument();
  });

  it('checkout_confirmed_savesCheckoutInfoAndNavigates', async () => {
    const item = buildBinItem({ name: 'Alpha', bin: 'A1', quantity: 2 });
    mutateAsync.mockResolvedValue({});
    renderCart([item]);

    await userEvent.click(await screen.findByRole('button', { name: 'shopping:shoppingCart.checkout' }));
    const confirmButtons = screen.getAllByRole('button', { name: 'shopping:shoppingCart.checkout' });
    await userEvent.click(confirmButtons[confirmButtons.length - 1]);

    const shopper = buildShopper();
    const checkoutBody = {
      shopper: {
        classLoad: shopper.classLoad,
        email: shopper.email,
        firstName: shopper.firstName,
        grade: shopper.grade,
        lastName: shopper.lastName,
        school: shopper.school,
        shopperId: shopper.shopperId,
      },
      items: [item],
    };
    expect(mutateAsync).toHaveBeenCalledWith({ data: checkoutBody });
    expect(JSON.parse(localStorage.getItem(storageKeys.checkoutInfo) || 'null')).toEqual(checkoutBody);
    expect(navigate).toHaveBeenCalledWith('/checkout-success', { replace: true });
  });

  it('checkout_requestFails_showsErrorAndStaysOnCart', async () => {
    vi.mocked(useMutateData).mockReturnValue({
      mutateAsync,
      isLoading: false,
      status: QueryStatus.error,
    } as ReturnType<typeof useMutateData>);
    renderCart();

    expect(await screen.findByText('Alpha')).toBeInTheDocument();
    expect(enqueueSnackbar).toHaveBeenCalledWith('shopping:shoppingCart.checkoutError', {
      variant: 'error',
    });
    expect(navigate).not.toHaveBeenCalled();
  });
});
