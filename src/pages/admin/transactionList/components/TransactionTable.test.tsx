import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Transaction } from 'src/@types/transactions';
import { Status } from 'src/components/RenderComponent';
import { routerFuture } from 'src/test/routerFuture';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import { TransactionTable } from './TransactionTable';

class ResizeObserverStub {
  observe() {
    return undefined;
  }

  unobserve() {
    return undefined;
  }

  disconnect() {
    return undefined;
  }
}

vi.stubGlobal('ResizeObserver', ResizeObserverStub);

vi.mock('src/hooks/usePermissions', () => ({
  default: () => ({
    hasGroup: true,
    isDirector: false,
    canAccessAdminPath: () => true,
  }),
}));

const row = (fullName: string): Transaction => ({
  _id: fullName,
  fullName,
  email: `${fullName}@school.test`,
  grade: '3',
  school: 'Lincoln',
  totalCount: 2,
  shopperId: 'shopper-1',
  createdAt: '2026-11-12T14:00:00.000Z',
});

const renderTable = (transactions: Transaction[]) =>
  render(
    <MemoryRouter future={routerFuture}>
      <ThemeProvider>
        <TransactionTable transactions={transactions} isLoading={false} status={Status.success} />
      </ThemeProvider>
    </MemoryRouter>
  );

describe('TransactionTable search', () => {
  it('TransactionTable_searchActive_keepsTheFilterWhenRowsArrive', async () => {
    const ada = row('Ada Lovelace');
    const grace = row('Grace Hopper');
    const alan = row('Alan Turing');
    const { rerender } = renderTable([ada, grace]);

    await userEvent.type(screen.getByLabelText('Search'), 'ada');

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.queryByText('Grace Hopper')).not.toBeInTheDocument();

    rerender(
      <MemoryRouter future={routerFuture}>
        <ThemeProvider>
          <TransactionTable
            transactions={[ada, grace, alan]}
            isLoading={false}
            status={Status.success}
          />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.queryByText('Grace Hopper')).not.toBeInTheDocument();
    expect(screen.queryByText('Alan Turing')).not.toBeInTheDocument();
  });
});
