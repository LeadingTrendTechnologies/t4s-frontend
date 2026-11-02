import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { buildShoppingContext } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import { InputBinManually } from './InputBinManually';

describe('InputBinManually', () => {
  it('onSubmit_lowercaseLocation_submitsUppercaseTrimmed', async () => {
    const setData = vi.fn();

    render(
      <ShoppingContext.Provider value={buildShoppingContext()}>
        <InputBinManually setData={setData} />
      </ShoppingContext.Provider>
    );

    await userEvent.type(screen.getByRole('textbox'), ' a1 ');
    await userEvent.click(screen.getByRole('button', { name: 'shopping:scanBin.getItems' }));

    await waitFor(() => expect(setData).toHaveBeenCalledWith('A1'));
  });

  it('onSubmit_blankLocation_doesNotSubmit', async () => {
    const setData = vi.fn();

    render(
      <ShoppingContext.Provider value={buildShoppingContext()}>
        <InputBinManually setData={setData} />
      </ShoppingContext.Provider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'shopping:scanBin.getItems' }));

    expect(await screen.findByText('shopping:scanBin.rackRequired')).toBeInTheDocument();
    expect(setData).not.toHaveBeenCalled();
  });
});
