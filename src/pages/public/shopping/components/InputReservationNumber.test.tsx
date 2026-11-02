import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { getShopper } from 'src/api/shopper';
import storageKeys from 'src/constants/storageKeys';
import { ShoppingProvider } from 'src/contexts/ShoppingContext';
import { buildShopper } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import { InputReservationNumber } from './InputReservationNumber';

vi.mock('src/api/shopper', () => ({
  getShopper: vi.fn(),
}));

const pasteCode = (code: string) => {
  const event = new Event('paste', { bubbles: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => code },
  });
  document.dispatchEvent(event);
};

const verifyButton = () => screen.getByRole('button', { name: 'shopping:userInfo.userCode.verify' });

describe('InputReservationNumber', () => {
  it('verify_fewerThanFourCharacters_staysDisabled', async () => {
    render(<InputReservationNumber setError={vi.fn()} />);

    await userEvent.type(screen.getAllByRole('textbox')[0], 'A');

    expect(verifyButton()).toBeDisabled();
  });

  it('verify_pastedCode_enablesButton', async () => {
    render(<InputReservationNumber setError={vi.fn()} />);

    pasteCode('AB12');

    await waitFor(() => expect(verifyButton()).toBeEnabled());
  });

  it('verify_knownShopper_setsShopper', async () => {
    const shopper = buildShopper();
    vi.mocked(getShopper).mockResolvedValue({ shopper });

    render(
      <ShoppingProvider>
        <InputReservationNumber setError={vi.fn()} />
      </ShoppingProvider>
    );

    pasteCode('AB12');
    await waitFor(() => expect(verifyButton()).toBeEnabled());
    await userEvent.click(verifyButton());

    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem(storageKeys.shopper) || 'null')).toEqual(shopper)
    );
    expect(getShopper).toHaveBeenCalledWith({ shopperId: 'AB12' });
  });

  it('verify_unknownCode_showsError', async () => {
    vi.mocked(getShopper).mockRejectedValue(new Error('Shopper not found'));

    function Host() {
      const [error, setError] = useState('');
      return (
        <>
          <div>{error}</div>
          <InputReservationNumber setError={setError} />
        </>
      );
    }

    render(<Host />);
    pasteCode('ZZ99');
    await waitFor(() => expect(verifyButton()).toBeEnabled());
    await userEvent.click(verifyButton());

    expect(await screen.findByText('Shopper not found')).toBeInTheDocument();
  });
});
