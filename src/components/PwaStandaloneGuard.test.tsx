import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { vi } from 'vitest';
import PwaStandaloneGuard from './PwaStandaloneGuard';

const authState = vi.hoisted(() => ({
  isAuthenticated: false,
  isInitialized: true,
}));

const standaloneState = vi.hoisted(() => ({
  standalone: true,
}));

const permissionState = vi.hoisted(() => ({
  isDirector: false,
  homePath: '/admin',
}));

vi.mock('src/hooks/useAuth', () => ({
  default: () => authState,
}));

vi.mock('src/hooks/usePermissions', () => ({
  default: () => permissionState,
}));

vi.mock('src/utils/pwaDisplay', async () => {
  const actual = await vi.importActual<typeof import('src/utils/pwaDisplay')>('src/utils/pwaDisplay');
  return {
    ...actual,
    isStandaloneDisplay: () => standaloneState.standalone,
  };
});

vi.mock('src/components/LoadingScreen', () => ({
  default: () => <div>loading-screen</div>,
}));

const renderGuard = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <PwaStandaloneGuard>
        <Routes>
          <Route path="/login" element={<div>login-screen</div>} />
          <Route path="/admin" element={<div>admin-screen</div>} />
          <Route path="/admin/transaction/list" element={<div>transaction-screen</div>} />
          <Route path="/" element={<div>home-screen</div>} />
          <Route path="/shop" element={<div>shop-screen</div>} />
          <Route path="/checkout-success" element={<div>receipt-screen</div>} />
        </Routes>
      </PwaStandaloneGuard>
    </MemoryRouter>
  );

describe('PwaStandaloneGuard', () => {
  beforeEach(() => {
    authState.isAuthenticated = false;
    authState.isInitialized = true;
    standaloneState.standalone = true;
    permissionState.isDirector = false;
    permissionState.homePath = '/admin';
  });

  it('PwaStandaloneGuard_standalonePublicHome_redirectsToLogin', () => {
    renderGuard('/');

    expect(screen.getByText('login-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneShop_redirectsToLogin', () => {
    renderGuard('/shop');

    expect(screen.getByText('login-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneSignedInShop_keepsShop', () => {
    authState.isAuthenticated = true;

    renderGuard('/shop');

    expect(screen.getByText('shop-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneDirectorShop_redirectsToTransactions', () => {
    authState.isAuthenticated = true;
    permissionState.isDirector = true;
    permissionState.homePath = '/admin/transaction/list';

    renderGuard('/shop');

    expect(screen.getByText('transaction-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneSignedInCheckoutSuccess_keepsReceipt', () => {
    authState.isAuthenticated = true;

    renderGuard('/checkout-success');

    expect(screen.getByText('receipt-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneSignedInPublicHome_redirectsToAdmin', () => {
    authState.isAuthenticated = true;

    renderGuard('/');

    expect(screen.getByText('admin-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneDirectorPublicHome_redirectsToTransactions', () => {
    authState.isAuthenticated = true;
    permissionState.isDirector = true;
    permissionState.homePath = '/admin/transaction/list';

    renderGuard('/');

    expect(screen.getByText('transaction-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_browserPublicHome_keepsHome', () => {
    standaloneState.standalone = false;

    renderGuard('/');

    expect(screen.getByText('home-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneLogin_uninitialized_showsLoading', () => {
    authState.isInitialized = false;

    renderGuard('/login');

    expect(screen.getByText('loading-screen')).toBeInTheDocument();
    expect(screen.queryByText('login-screen')).not.toBeInTheDocument();
  });

  it('PwaStandaloneGuard_standaloneLogin_initializedSignedOut_showsLogin', () => {
    renderGuard('/login');

    expect(screen.getByText('login-screen')).toBeInTheDocument();
  });

  it('PwaStandaloneGuard_browserLogin_uninitialized_showsLogin', () => {
    standaloneState.standalone = false;
    authState.isInitialized = false;

    renderGuard('/login');

    expect(screen.getByText('login-screen')).toBeInTheDocument();
    expect(screen.queryByText('loading-screen')).not.toBeInTheDocument();
  });
});
