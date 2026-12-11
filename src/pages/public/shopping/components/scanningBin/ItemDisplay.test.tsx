import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { buildBinItem, buildShoppingContext } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import { ItemDisplay } from './ItemDisplay';

const amountField = () => screen.getByRole('spinbutton');

const renderItems = (item = buildBinItem({ quantity: 0 }), updateCart = vi.fn()) => {
  render(
    <ShoppingContext.Provider value={buildShoppingContext({ updateCart })}>
      <ItemDisplay open onClose={vi.fn()} items={[item]} />
    </ShoppingContext.Provider>
  );

  return { updateCart };
};

const plusButton = () => {
  const iconButtons = within(screen.getByRole('dialog'))
    .getAllByRole('button')
    .filter((button) => button.textContent === '');
  return iconButtons[iconButtons.length - 1];
};

describe('ItemDisplay', () => {
  it('increaseAmount_belowLimit_updatesQuantity', async () => {
    const { updateCart } = renderItems(buildBinItem({ quantity: 0, limit: 2 }));

    await userEvent.click(plusButton());
    await userEvent.click(screen.getByRole('button', { name: 'common:save' }));

    expect(updateCart).toHaveBeenCalledWith([
      expect.objectContaining({ _id: 'item-1', quantity: 1 }),
    ]);
  });

  it('increaseAmount_atLimit_doesNotIncrease', async () => {
    renderItems(buildBinItem({ quantity: 2, limit: 2 }));

    await waitFor(() => expect(amountField()).toHaveValue(2));
    await userEvent.click(plusButton());

    expect(amountField()).toHaveValue(2);
  });

  it('onChange_overLimit_disablesSave', async () => {
    renderItems(buildBinItem({ quantity: 0, limit: 2 }));

    await userEvent.type(amountField(), '5');

    expect(screen.getByText('shopping:scanBin.selectItems.moreThanLimit')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'common:save' })).toBeDisabled();
  });

  it('duplicateIds_changeEachRowIndependently', async () => {
    const updateCart = vi.fn();
    render(
      <ShoppingContext.Provider value={buildShoppingContext({ updateCart })}>
        <ItemDisplay
          open
          onClose={vi.fn()}
          items={[
            buildBinItem({ _id: 'item-1', name: 'Pencils', quantity: 0, limit: 5 }),
            buildBinItem({ _id: 'item-1', name: 'Erasers', quantity: 0, limit: 5 }),
          ]}
        />
      </ShoppingContext.Provider>
    );

    const fields = screen.getAllByRole('spinbutton');
    await userEvent.type(fields[1], '3');

    expect(fields[1]).toHaveValue(3);
    expect(fields[0]).toHaveValue(null);

    await userEvent.click(screen.getByRole('button', { name: 'common:save' }));

    expect(updateCart).toHaveBeenCalledWith([
      expect.objectContaining({ name: 'Pencils', quantity: 0 }),
      expect.objectContaining({ name: 'Erasers', quantity: 3 }),
    ]);
  });

  it('onChange_zero_removesLineOnSave', async () => {
    const { updateCart } = renderItems(buildBinItem({ quantity: 2, limit: 2 }));

    await waitFor(() => expect(amountField()).toHaveValue(2));
    await userEvent.clear(amountField());
    await userEvent.click(screen.getByRole('button', { name: 'common:save' }));

    expect(updateCart).toHaveBeenCalledWith([
      expect.objectContaining({ _id: 'item-1', quantity: 0 }),
    ]);
  });
});
