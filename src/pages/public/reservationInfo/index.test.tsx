import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from 'react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ShopperReservation, ShopperReservationsResponse } from 'src/@types/shopper';
import { getShopperReservations } from 'src/api/shopper';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { routerFuture } from 'src/test/routerFuture';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import ReservationInfo from './index';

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

vi.mock('src/api/shopper', () => ({
  getShopperReservations: vi.fn(),
}));

const reservationStart = '2026-04-15T12:00:00';

const buildReservation = (overrides: Partial<ShopperReservation> = {}): ShopperReservation => ({
  name: 'Supply Pickup',
  start: reservationStart,
  end: reservationStart,
  timeSlot: '10:00 AM',
  eventId: 'event-1',
  ...overrides,
});

const buildResponse = (
  overrides: Partial<ShopperReservationsResponse> = {}
): ShopperReservationsResponse => ({
  firstName: 'Alex',
  reservations: [],
  ...overrides,
});

const mockReservationsQuery = ({
  data,
  isError = false,
}: {
  data?: ShopperReservationsResponse;
  isError?: boolean;
}) => {
  vi.mocked(useGetData).mockReturnValue({
    data,
    isError,
  } as ReturnType<typeof useGetData>);
};

const renderReservationInfo = (shopperId = 'shopper-1') => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const hasShopperId = shopperId !== '';

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        future={routerFuture}
        initialEntries={[hasShopperId ? `/shopper-reservations/${shopperId}` : '/']}
      >
        <HelmetProvider>
          <ThemeProvider>
            <Routes>
              <Route
                path={hasShopperId ? '/shopper-reservations/:id' : '/'}
                element={<ReservationInfo />}
              />
            </Routes>
          </ThemeProvider>
        </HelmetProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('ReservationInfo', () => {
  beforeEach(() => {
    vi.mocked(useGetData).mockReset();
    vi.mocked(getShopperReservations).mockReset();
  });

  it('ReservationInfo_mount_setsDocumentTitle', async () => {
    mockReservationsQuery({ data: buildResponse() });
    renderReservationInfo();

    await waitFor(() => expect(document.title).toBe('Reservation | T4S'));
  });

  it('ReservationInfo_reservationsLoaded_showsShopperTitleAndHelp', () => {
    mockReservationsQuery({ data: buildResponse() });
    renderReservationInfo();

    expect(screen.getByRole('heading', { name: "Alex's Reservations" })).toBeInTheDocument();
    expect(
      screen.getByText('Need to change the time or delete a reservation? We can help!')
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Upcoming Reservations' })).toBeInTheDocument();
  });

  it('ReservationInfo_reservationsLoaded_showsReservationTime', () => {
    mockReservationsQuery({
      data: buildResponse({ reservations: [buildReservation()] }),
    });
    renderReservationInfo();

    expect(screen.getByText('Wednesday, April 15th, 2026 at 10:00 AM')).toBeInTheDocument();
    expect(screen.queryByText('No reservations available')).not.toBeInTheDocument();
  });

  it('ReservationInfo_noReservations_showsEmptyMessage', () => {
    mockReservationsQuery({ data: buildResponse({ reservations: [] }) });
    renderReservationInfo();

    expect(screen.getByRole('heading', { name: "Alex's Reservations" })).toBeInTheDocument();
    expect(screen.getByText('No reservations available')).toBeInTheDocument();
  });

  it('ReservationInfo_missingFirstName_omitsShopperName', () => {
    mockReservationsQuery({
      data: { reservations: [] } as ShopperReservationsResponse,
    });
    renderReservationInfo();

    expect(
      screen.getByText('Need to change the time or delete a reservation? We can help!')
    ).toBeInTheDocument();
    expect(screen.getByText('No reservations available')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: "Alex's Reservations" })).not.toBeInTheDocument();
  });

  it('ReservationInfo_fetchError_showsErrorCopyAndHidesList', () => {
    mockReservationsQuery({
      data: buildResponse({ reservations: [buildReservation()] }),
      isError: true,
    });
    renderReservationInfo();

    expect(
      screen.getByRole('heading', { name: 'Error fetching reservations' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Make sure that your code is correct in the url above.')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Upcoming Reservations' })
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Wednesday, April 15th, 2026 at 10:00 AM')).not.toBeInTheDocument();
  });

  it('ReservationInfo_routeId_requestsShopperReservations', async () => {
    mockReservationsQuery({ data: buildResponse() });
    renderReservationInfo('shopper-1');

    expect(useGetData).toHaveBeenCalledWith(
      [QueryKey.shopperReservations, 'shopper-1'],
      expect.any(Function),
      { enabled: true }
    );

    const queryFn = vi.mocked(useGetData).mock.calls[0][1] as () => Promise<unknown>;
    await queryFn();

    expect(getShopperReservations).toHaveBeenCalledWith('shopper-1');
  });

  it('ReservationInfo_missingId_disablesQuery', () => {
    mockReservationsQuery({ data: buildResponse() });
    renderReservationInfo('');

    expect(useGetData).toHaveBeenCalledWith(
      [QueryKey.shopperReservations, ''],
      expect.any(Function),
      {
        enabled: false,
      }
    );
  });
});
