import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import { Event } from 'src/@types/calendar';
import { getEvents } from 'src/api/events';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import ThemeProvider from 'src/theme';
import { fDateTimeWithoutTime, formatTime } from 'src/utils/formatTime';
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
    <MemoryRouter>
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

  it('Reservation_eventsLoaded_showsCardLinkDateAndDescription', () => {
    const event = buildEvent({
      _id: 'event-1',
      name: 'Supply Pickup',
      description: 'Pick up school supplies',
    });
    mockEventsQuery({
      data: [event],
      status: 'success',
    });
    renderReservation();

    expect(screen.getByRole('heading', { name: 'Supply Pickup' })).toBeInTheDocument();
    expect(screen.getByText(fDateTimeWithoutTime(event.start))).toBeInTheDocument();
    expect(
      screen.getByText(`${formatTime(event.start)} - ${formatTime(event.end)}`)
    ).toBeInTheDocument();
    expect(screen.getByText('Pick up school supplies')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Supply Pickup/ })).toHaveAttribute(
      'href',
      '/reserve/event-1'
    );
    expect(screen.getByText('reservation:events.clickToReserve')).toBeInTheDocument();
  });

  it('Reservation_eventsLoaded_sortsCardsByStartTime', () => {
    mockEventsQuery({
      data: [
        buildEvent({
          _id: 'later',
          name: 'Later Pickup',
          start: '2026-06-01T16:00:00.000Z',
          end: '2026-06-01T17:00:00.000Z',
        }),
        buildEvent({
          _id: 'earlier',
          name: 'Earlier Pickup',
          start: '2026-04-01T16:00:00.000Z',
          end: '2026-04-01T17:00:00.000Z',
        }),
      ],
      status: 'success',
    });
    renderReservation();

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/reserve/earlier');
    expect(links[1]).toHaveAttribute('href', '/reserve/later');
  });

  it('Reservation_noEventData_showsEmptyMessage', () => {
    mockEventsQuery({ status: 'success' });
    renderReservation();

    expect(screen.getByText('reservation:events.empty')).toBeInTheDocument();
    expect(screen.getByText('reservation:events.emptyDetail')).toBeInTheDocument();
    expect(screen.queryByText('Supply Pickup')).not.toBeInTheDocument();
  });

  it('Reservation_eventsLoading_showsSkeletons', () => {
    mockEventsQuery({ status: 'loading' });
    renderReservation();

    expect(screen.getByLabelText('reservation:events.loading')).toBeInTheDocument();
    expect(document.querySelectorAll('.MuiSkeleton-root')).toHaveLength(3);
    expect(screen.queryByText('reservation:events.empty')).not.toBeInTheDocument();
  });

  it('Reservation_eventsError_showsErrorMessage', () => {
    mockEventsQuery({ status: 'error' });
    renderReservation();

    expect(screen.getByText('reservation:events.error')).toBeInTheDocument();
  });
});
