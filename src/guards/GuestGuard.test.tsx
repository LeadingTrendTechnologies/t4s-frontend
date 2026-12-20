import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { vi } from 'vitest';
import GuestGuard from './GuestGuard';

const authState = vi.hoisted(() => ({
  isAuthenticated: false,
}));

const permissionState = vi.hoisted(() => ({
  homePath: '/admin',
}));

vi.mock('src/hooks/useAuth', () => ({
  default: () => authState,
}));

vi.mock('src/hooks/usePermissions', () => ({
  default: () => permissionState,
}));

const renderGuard = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestGuard>
              <div>login-screen</div>
            </GuestGuard>
          }
        />
        <Route path="/admin" element={<div>admin-screen</div>} />
        <Route path="/admin/transaction/list" element={<div>transaction-screen</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('GuestGuard', () => {
  beforeEach(() => {
    authState.isAuthenticated = false;
    permissionState.homePath = '/admin';
  });

  it('GuestGuard_signedOut_keepsLogin', () => {
    renderGuard();

    expect(screen.getByText('login-screen')).toBeInTheDocument();
  });

  it('GuestGuard_signedInStaff_goesToAdmin', () => {
    authState.isAuthenticated = true;

    renderGuard();

    expect(screen.getByText('admin-screen')).toBeInTheDocument();
  });

  it('GuestGuard_signedInDirector_goesToTransactions', () => {
    authState.isAuthenticated = true;
    permissionState.homePath = '/admin/transaction/list';

    renderGuard();

    expect(screen.getByText('transaction-screen')).toBeInTheDocument();
  });
});
