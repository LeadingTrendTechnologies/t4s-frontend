import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { generateItemReport, ItemReport } from 'src/api/inventory';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { routerFuture } from 'src/test/routerFuture';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import Reports from './index';

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>(
    'src/hooks/useQueryHook'
  );
  return { ...actual, useGetData: vi.fn() };
});

vi.mock('src/api/inventory', () => ({
  generateItemReport: vi.fn(),
}));

vi.mock('src/hooks/usePermissions', () => ({
  default: () => ({
    hasGroup: true,
    isDirector: false,
    canAccessAdminPath: () => true,
  }),
}));

const report: ItemReport = {
  startDate: '11/2026',
  endDate: '11/2026',
  items: [{ name: 'Pencils', amount: 12 }],
  totalCost: 24.5,
  schools: [{ name: 'Lincoln', teachers: 3 }],
  studentsImpacted: 40,
};

const mockReportQuery = ({
  data,
  isLoading = false,
  isError = false,
  error = null,
}: {
  data?: ItemReport;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
} = {}) => {
  vi.mocked(useGetData).mockImplementation((key) => {
    const [, startDate, endDate] = key as [string, string, string];
    return {
      data: data && { ...data, startDate, endDate },
      isLoading,
      isError,
      error,
    } as ReturnType<typeof useGetData>;
  });
};

const renderReports = () =>
  render(
    <MemoryRouter future={routerFuture}>
      <HelmetProvider>
        <ThemeProvider>
          <Reports />
        </ThemeProvider>
      </HelmetProvider>
    </MemoryRouter>
  );

describe('Reports', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 2, 12));
    vi.mocked(useGetData).mockReset();
    vi.mocked(generateItemReport).mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Reports_defaultRange_requestsCurrentMonthAndShowsReport', async () => {
    mockReportQuery({ data: report });
    renderReports();

    expect(useGetData).toHaveBeenCalledWith(
      [QueryKey.itemReport, '11/2026', '11/2026'],
      expect.any(Function)
    );
    expect(screen.getByRole('button', { name: 'Current month', pressed: true })).toBeInTheDocument();
    expect(screen.getByText('November 2026')).toBeInTheDocument();
    expect(screen.getByText('$24.50')).toBeInTheDocument();
    expect(screen.getByText('40')).toBeInTheDocument();
    expect(screen.getByText('Pencils')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Lincoln')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();

    const queryFn = vi.mocked(useGetData).mock.calls[0][1] as () => Promise<unknown>;
    await queryFn();
    expect(generateItemReport).toHaveBeenCalledWith('11/2026', '11/2026');
  });

  it('Reports_rangeChange_requestsEachPreset', async () => {
    mockReportQuery({ data: report });
    renderReports();

    await userEvent.click(screen.getByRole('button', { name: 'Last 3 months' }));
    expect(useGetData).toHaveBeenLastCalledWith(
      [QueryKey.itemReport, '09/2026', '11/2026'],
      expect.any(Function)
    );
    expect(screen.getByText('September 2026 – November 2026')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Last 6 months' }));
    expect(useGetData).toHaveBeenLastCalledWith(
      [QueryKey.itemReport, '06/2026', '11/2026'],
      expect.any(Function)
    );

    await userEvent.click(screen.getByRole('button', { name: 'Current Year' }));
    expect(useGetData).toHaveBeenLastCalledWith(
      [QueryKey.itemReport, '01/2026', '11/2026'],
      expect.any(Function)
    );
    expect(screen.getByText('January 2026 – November 2026')).toBeInTheDocument();
  });

  it('Reports_itemSearch_filtersByNameAndClears', async () => {
    mockReportQuery({
      data: {
        ...report,
        items: [
          { name: 'Pencils', amount: 12 },
          { name: 'Notebooks', amount: 4 },
        ],
      },
    });
    renderReports();

    expect(screen.getByText('Pencils')).toBeInTheDocument();
    expect(screen.getByText('Notebooks')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('$24.50')).toBeInTheDocument();
    expect(screen.getByText('Lincoln')).toBeInTheDocument();

    const search = screen.getByRole('textbox', { name: 'Search' });
    await userEvent.type(search, 'note');

    expect(screen.queryByText('Pencils')).not.toBeInTheDocument();
    expect(screen.queryByText('1')).not.toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Notebooks')).toBeInTheDocument();
    expect(screen.getByText('$24.50')).toBeInTheDocument();
    expect(screen.getByText('Lincoln')).toBeInTheDocument();

    await userEvent.clear(search);

    expect(screen.getByText('Pencils')).toBeInTheDocument();
    expect(screen.getByText('Notebooks')).toBeInTheDocument();

    await userEvent.type(search, 'zzz');
    expect(screen.getByText('No items match your search')).toBeInTheDocument();
    expect(screen.queryByText('Pencils')).not.toBeInTheDocument();
  });

  it('Reports_emptyLists_showsEmptyMessages', () => {
    mockReportQuery({
      data: { ...report, items: [], schools: [] },
    });
    renderReports();

    expect(screen.getByText('No items for this range')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Search' })).not.toBeInTheDocument();
    expect(screen.getByText('No schools for this range')).toBeInTheDocument();
  });

  it('Reports_loading_showsSpinner', () => {
    mockReportQuery({ isLoading: true });
    renderReports();

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByText('Pencils')).not.toBeInTheDocument();
  });

  it('Reports_error_showsAlert', () => {
    mockReportQuery({ isError: true, error: 'Could not load the report' });
    renderReports();

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load the report');
    expect(screen.queryByText('Pencils')).not.toBeInTheDocument();
  });
});
