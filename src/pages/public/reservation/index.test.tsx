import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import { Event } from 'src/@types/calendar';
import { getEvents } from 'src/api/events';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { routerFuture } from 'src/test/routerFuture';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import Reservation from './index';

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

const currentMonthDate = () => {
  const date = new Date();
  date.setDate(15);
  date.setHours(12, 0, 0, 0);
  return date.toISOString();
};

const buildEvent = (overrides: Partial<Event> = {}): Event => ({
  _id: 'event-1',
  name: 'Supply Pickup',
  description: 'Pick up school supplies',
  start: currentMonthDate(),
  end: currentMonthDate(),
  spot: 'A1',
  ...overrides,
});

const mockEventsQuery = ({
  data,
  status,
}: {
  data?: Event[];
  status: 'success' | 'loading' | 'error';
}) => {
  vi.mocked(useGetData).mockReturnValue({
    data,
    status,
  } as ReturnType<typeof useGetData>);
};

const renderReservation = () =>
  render(
    <MemoryRouter future={routerFuture}>
      <HelmetProvider>
        <ThemeProvider>
          <Reservation />
        </ThemeProvider>
      </HelmetProvider>
    </MemoryRouter>
  );

describe('Reservation', () => {
  beforeEach(() => {
    vi.mocked(useGetData).mockReset();
  });

  it('Reservation_mount_setsDocumentTitle', async () => {
    mockEventsQuery({ status: 'success' });
    renderReservation();

    await waitFor(() => expect(document.title).toBe('reservation:title | T4S'));
  });

  it('Reservation_mount_showsTitleAndSubtitle', () => {
    mockEventsQuery({ status: 'success' });
    renderReservation();

    expect(screen.getByRole('heading', { name: 'reservation:title' })).toBeInTheDocument();
    expect(screen.getByText('reservation:subtitle')).toBeInTheDocument();
  });

  it('Reservation_mount_requestsEvents', () => {
    mockEventsQuery({ status: 'success' });
    renderReservation();

    expect(useGetData).toHaveBeenCalledWith(QueryKey.events, getEvents);
  });

  it('Reservation_eventsLoaded_showsEventName', async () => {
    mockEventsQuery({
      data: [buildEvent({ name: 'Supply Pickup' })],
      status: 'success',
    });
    renderReservation();

    expect(await screen.findByText('Supply Pickup')).toBeInTheDocument();
  });

  it('Reservation_noEventData_showsCalendarWithoutEvents', () => {
    mockEventsQuery({ status: 'success' });
    renderReservation();

    expect(document.querySelector('.fc-daygrid')).toBeInTheDocument();
    expect(screen.queryByText('Supply Pickup')).not.toBeInTheDocument();
  });
});
