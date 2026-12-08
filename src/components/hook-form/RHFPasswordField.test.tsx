import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountListItem } from 'src/api/account';
import 'src/test/registerMocks';
import { ChangePassword } from 'src/pages/admin/settings/components/ChangePassword';
import UserPasswordForm from 'src/pages/admin/modifyUser/components/UserPasswordForm';

const account: AccountListItem = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  username: 'ada',
  email: 'ada@school.edu',
  groups: ['Admin'],
};

const fillFromBrowser = async (input: HTMLElement, value: string) => {
  const prototype = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  prototype?.set?.call(input, value);
  const autofill = new Event('animationstart');
  Object.defineProperty(autofill, 'animationName', { value: 'mui-auto-fill' });
  await act(async () => {
    input.dispatchEvent(autofill);
  });
};

describe('password visibility after autofill', () => {
  it('ChangePassword_autofilledFields_keepsShowPasswordControl', async () => {
    render(<ChangePassword />);

    const showButtons = screen.getAllByRole('button', { name: 'Show password' });
    expect(showButtons).toHaveLength(3);

    const current = screen.getByLabelText('Current password');
    const next = screen.getByLabelText('New password');
    const confirm = screen.getByLabelText('Confirm new password');
    await fillFromBrowser(current, 'Current1!');
    await fillFromBrowser(next, 'Generated1!');
    await fillFromBrowser(confirm, 'Generated1!');

    expect(screen.getAllByRole('button', { name: 'Show password' })).toHaveLength(3);

    await userEvent.click(screen.getAllByRole('button', { name: 'Show password' })[1]);

    expect(next).toHaveAttribute('type', 'text');
    expect(next).toHaveValue('Generated1!');
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument();
  });

  it('UserPasswordForm_autofilledFields_keepsShowPasswordControl', async () => {
    render(<UserPasswordForm account={account} />);

    expect(screen.getAllByRole('button', { name: 'Show password' })).toHaveLength(2);

    const password = screen.getByLabelText('New password*');
    await fillFromBrowser(password, 'Generated1!');

    expect(screen.getAllByRole('button', { name: 'Show password' })).toHaveLength(2);

    await userEvent.click(screen.getAllByRole('button', { name: 'Show password' })[0]);

    expect(password).toHaveAttribute('type', 'text');
    expect(password).toHaveValue('Generated1!');
  });
});
