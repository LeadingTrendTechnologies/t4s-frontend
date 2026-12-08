import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import { Event } from 'src/@types/calendar';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import ThemeProvider from 'src/theme';
import { fDateTimeWithoutTime, formatTime } from 'src/utils/formatTime';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import Calendar from './index';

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

vi.mock('src/hooks/usePermissions', () => ({
  default: () => ({
    hasGroup: true,
    isDirector: false,
    canAccessAdminPath: () => true,
  }),
}));

const buildEvent = (overrides: Partial<Event> = {}): Event => ({
  _id: 'event-1',
  name: 'Supply Pickup',
  description: 'Pick up school supplies',
  start: '2026-04-15T16:00:00.000Z',
  end: '2026-04-15T18:00:00.000Z',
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

const renderCalendar = () =>
  render(
    <MemoryRouter>
      <HelmetProvider>
        <ThemeProvider>
          <Calendar />
        </ThemeProvider>
      </HelmetProvider>
    </MemoryRouter>
  );

describe('Calendar', () => {
  beforeEach(() => {
    vi.mocked(useGetData).mockReset();
  });

  it('Calendar_eventsLoaded_showsCardsThatOpenTheEventEditor', () => {
    const event = buildEvent();
    mockEventsQuery({ data: [event], status: 'success' });
    renderCalendar();

    expect(screen.getByRole('heading', { name: 'Events' })).toBeInTheDocument();
    expect(useGetData).toHaveBeenCalledWith(QueryKey.adminEvents, expect.any(Function));
    expect(screen.getByRole('heading', { name: 'Supply Pickup' })).toBeInTheDocument();
    expect(screen.getByText(fDateTimeWithoutTime(event.start))).toBeInTheDocument();
    expect(
      screen.getByText(`${formatTime(event.start)} - ${formatTime(event.end)}`)
    ).toBeInTheDocument();
    expect(screen.getByText('Pick up school supplies')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Supply Pickup/ })).toHaveAttribute(
      'href',
      '/admin/calendar/event/event-1'
    );
    expect(screen.getByRole('link', { name: 'New Event' })).toHaveAttribute(
      'href',
      '/admin/calendar/event/new'
    );
    expect(screen.queryByText('reservation:events.clickToReserve')).not.toBeInTheDocument();
  });

  it('Calendar_noEvents_showsAdminEmptyMessage', () => {
    mockEventsQuery({ data: [], status: 'success' });
    renderCalendar();

    expect(screen.getByText('No events created')).toBeInTheDocument();
    expect(screen.queryByText('reservation:events.empty')).not.toBeInTheDocument();
    expect(screen.queryByText('reservation:events.emptyDetail')).not.toBeInTheDocument();
  });
});
