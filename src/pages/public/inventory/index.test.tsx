import { render, screen, waitFor, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { Item } from 'src/@types/item';
import { getInventory } from 'src/api/inventory';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { buildItem } from 'src/test/shoppingFixtures';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import Inventory from './index';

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

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>(
    'src/hooks/useQueryHook'
  );
  return { ...actual, useGetData: vi.fn() };
});

vi.mock('src/api/inventory', () => ({
  getInventory: vi.fn(),
  deleteItem: vi.fn(),
  downloadCart: vi.fn(),
}));

const columnHeaders = {
  inStock: 'inventory:table.inStock',
  limit: 'inventory:table.limit',
  location: 'inventory:table.location',
  description: 'inventory:table.description',
};

const mockInventoryQuery = ({
  data,
  status,
  isLoading,
}: {
  data?: Item[];
  status: 'success' | 'loading' | 'error';
  isLoading: boolean;
}) => {
  vi.mocked(useGetData).mockReturnValue({
    data,
    status,
    isLoading,
  } as ReturnType<typeof useGetData>);
};

const renderInventory = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <HelmetProvider>
          <Inventory />
        </HelmetProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

const expectColumnHeaders = () => {
  expect(screen.getByRole('columnheader', { name: /^inventory:table.name/ })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: columnHeaders.inStock })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: columnHeaders.limit })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: columnHeaders.location })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: columnHeaders.description })).toBeInTheDocument();
};

describe('Inventory', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.mocked(useGetData).mockReset();
    vi.mocked(getInventory).mockReset();
  });

  it('Inventory_mount_setsDocumentTitle', async () => {
    mockInventoryQuery({ status: 'success', isLoading: false });
    renderInventory();

    await waitFor(() => expect(document.title).toBe('inventory:title | T4S'));
  });

  it('Inventory_mount_showsTitleAndDescription', () => {
    mockInventoryQuery({ status: 'success', isLoading: false });
    renderInventory();

    expect(screen.getByRole('heading', { name: 'inventory:title' })).toBeInTheDocument();
    expect(screen.getByText('inventory:publicDescription')).toBeInTheDocument();
  });

  it('Inventory_mount_requestsInStockInventory', async () => {
    mockInventoryQuery({ status: 'success', isLoading: false });
    renderInventory();

    expect(useGetData).toHaveBeenCalledWith(QueryKey.userInventory, expect.any(Function));

    const queryFn = vi.mocked(useGetData).mock.calls[0][1] as () => Promise<unknown>;
    await queryFn();

    expect(getInventory).toHaveBeenCalledWith({ onlyInStock: true });
  });

  it('Inventory_itemsLoaded_showsStockColumnsAndJoinedLocations', () => {
    mockInventoryQuery({
      data: [
        buildItem({
          name: 'Pencils',
          amount: 10,
          limit: 2,
          locationKeys: ['A1', 'B2'],
          description: 'A box of pencils',
        }),
      ],
      status: 'success',
      isLoading: false,
    });
    renderInventory();

    expectColumnHeaders();

    const row = screen.getByRole('row', { name: /Pencils/ });
    expect(within(row).getByText('Pencils')).toBeInTheDocument();
    expect(within(row).getByText('10')).toBeInTheDocument();
    expect(within(row).getByText('2')).toBeInTheDocument();
    expect(within(row).getByText('A1, B2')).toBeInTheDocument();
    expect(within(row).getByText('A box of pencils')).toBeInTheDocument();
  });

  it('Inventory_itemWithoutLocations_showsBlankLocation', () => {
    mockInventoryQuery({
      data: [
        buildItem({
          name: 'Markers',
          locationKeys: undefined as unknown as string[],
        }),
      ],
      status: 'success',
      isLoading: false,
    });
    renderInventory();

    const row = screen.getByRole('row', { name: /Markers/ });
    const cells = within(row).getAllByRole('cell');

    expect(within(row).getByText('Markers')).toBeInTheDocument();
    expect(cells[3]).toHaveTextContent('');
  });

  it('Inventory_noInventoryData_showsEmptyTable', () => {
    mockInventoryQuery({ status: 'success', isLoading: false });
    renderInventory();

    expectColumnHeaders();
    expect(screen.getByRole('img', { name: 'No data' })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'common:search' })).not.toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'Pencils' })).not.toBeInTheDocument();
  });

  it('Inventory_loading_showsSkeletons', () => {
    mockInventoryQuery({
      data: [buildItem({ name: 'Pencils' })],
      status: 'loading',
      isLoading: true,
    });
    const { container } = renderInventory();

    expect(container.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(2);
    expect(screen.queryByRole('textbox', { name: 'common:search' })).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /^inventory:table.name/ })).toBeInTheDocument();
    expect(screen.queryByText('Pencils')).not.toBeInTheDocument();
  });

  it('Inventory_error_hidesInventoryTable', () => {
    mockInventoryQuery({
      data: [buildItem({ name: 'Pencils' })],
      status: 'error',
      isLoading: false,
    });
    const { container } = renderInventory();

    expect(container.querySelector('.MuiSkeleton-root')).toBeNull();
    expect(screen.queryByRole('textbox', { name: 'common:search' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: /^inventory:table.name/ })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'No data' })).not.toBeInTheDocument();
    expect(screen.queryByText('Pencils')).not.toBeInTheDocument();
  });
});
