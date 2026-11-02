import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Event } from 'src/@types/calendar';
import { Shopper } from 'src/@types/shopping';
import { getEvent } from 'src/api/events';
import { createReservation } from 'src/api/reservation';
import { useGetData } from 'src/hooks/useQueryHook';
import { routerFuture } from 'src/test/routerFuture';
import { buildShopper } from 'src/test/shoppingFixtures';
import ThemeProvider from 'src/theme';
import { vi } from 'vitest';
import 'src/test/registerMocks';
import ReserveSpot from './index';

const eventStart = '2026-04-15T16:00:00.000Z';
const eventEnd = '2026-04-15T18:00:00.000Z';
const formattedSchedule = `formatted-start:${eventStart} - formatted-end:${eventEnd}`;

type ReservationFormProps = {
  spots: Record<string, number>;
  makeReservation: (user: Shopper | null, selectedTime: string) => Promise<string>;
};

const harness = vi.hoisted(() => ({
  latestProps: null as ReservationFormProps | null,
}));

vi.mock('src/utils/formatTime', () => ({
  fDateTime: (date: string) => `formatted-start:${date}`,
  formatTime: (date: string) => `formatted-end:${date}`,
}));

vi.mock('src/hooks/useQueryHook', async () => {
  const actual = await vi.importActual<typeof import('src/hooks/useQueryHook')>(
    'src/hooks/useQueryHook'
  );
  return { ...actual, useGetData: vi.fn() };
});

vi.mock('src/api/events', () => ({
  getEvent: vi.fn(),
}));

vi.mock('src/api/reservation', () => ({
  createReservation: vi.fn(),
}));

vi.mock('src/pages/public/reserveSpot/components/MakeReservation', async () => {
  const React = await import('react');

  return {
    MakeReservation: ({ spots, makeReservation }: ReservationFormProps) => {
      harness.latestProps = { spots, makeReservation };
      return React.createElement(
        'div',
        { 'data-testid': 'make-reservation' },
        Object.keys(spots).join(',')
      );
    },
  };
});

const buildEvent = (overrides: Partial<Event> = {}): Event => ({
  _id: 'event-1',
  name: 'Supply Pickup',
  description: 'Pick up school supplies',
  start: eventStart,
  end: eventEnd,
  spot: 'A1',
  ...overrides,
});

const mockEventQuery = (data?: Event) => {
  vi.mocked(useGetData).mockReturnValue({
    data,
  } as ReturnType<typeof useGetData>);
};

const renderReserveSpot = (eventId = 'event-1') => {
  const hasEventId = eventId !== '';

  return render(
    <MemoryRouter
      future={routerFuture}
      initialEntries={[hasEventId ? `/reserve/${eventId}` : '/']}
    >
      <HelmetProvider>
        <ThemeProvider>
          <Routes>
            <Route path="/reservation" element={<div>calendar page</div>} />
            <Route path={hasEventId ? '/reserve/:eventId' : '/'} element={<ReserveSpot />} />
          </Routes>
        </ThemeProvider>
      </HelmetProvider>
    </MemoryRouter>
  );
};

const currentForm = () => {
  if (!harness.latestProps) {
    throw new Error('MakeReservation was not rendered');
  }

  return harness.latestProps;
};

const querySuccess = () => {
  const settings = vi.mocked(useGetData).mock.calls[0][2] as {
    onSuccess: (loadedEvent: Event) => void;
  };

  return settings.onSuccess;
};

describe('ReserveSpot', () => {
  beforeEach(() => {
    vi.mocked(useGetData).mockReset();
    vi.mocked(getEvent).mockReset();
    vi.mocked(createReservation).mockReset();
    harness.latestProps = null;
  });

  it('ReserveSpot_mount_setsDocumentTitle', async () => {
    mockEventQuery(buildEvent());
    renderReserveSpot();

    await waitFor(() => expect(document.title).toBe('reservation:title | T4S'));
  });

  it('ReserveSpot_mount_showsTitleAndBackButton', () => {
    mockEventQuery(buildEvent());
    renderReserveSpot();

    expect(screen.getByText('reservation:reserveSpot.titlePart1')).toBeInTheDocument();
    expect(screen.getByText('reservation:reserveSpot.titlePart2')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'reservation:reserveSpot.backToCalendar' })
    ).toBeInTheDocument();
    expect(screen.getByTestId('make-reservation')).toBeInTheDocument();
    expect(screen.queryByText('reservation:reserveSpot.success.title')).not.toBeInTheDocument();
  });

  it('ReserveSpot_eventLoaded_showsNameScheduleAndDescription', () => {
    mockEventQuery(
      buildEvent({
        name: 'Supply Pickup',
        description: 'Pick up school supplies',
        start: eventStart,
        end: eventEnd,
      })
    );
    renderReserveSpot();

    expect(screen.getByText('Supply Pickup')).toBeInTheDocument();
    expect(screen.getByText(formattedSchedule)).toBeInTheDocument();
    expect(screen.getByText('Description: Pick up school supplies')).toBeInTheDocument();
  });

  it('ReserveSpot_eventWithoutEnd_omitsSchedule', () => {
    mockEventQuery(
      buildEvent({
        name: 'Supply Pickup',
        start: eventStart,
        end: '',
      })
    );
    renderReserveSpot();

    expect(screen.getByText('Supply Pickup')).toBeInTheDocument();
    expect(screen.queryByText(formattedSchedule)).not.toBeInTheDocument();
    expect(screen.queryByText(`formatted-start:${eventStart}`)).not.toBeInTheDocument();
  });

  it('ReserveSpot_eventWithoutDescription_omitsDescription', () => {
    mockEventQuery(
      buildEvent({
        name: 'Supply Pickup',
        description: '',
      })
    );
    renderReserveSpot();

    expect(screen.getByText('Supply Pickup')).toBeInTheDocument();
    expect(screen.queryByText(/Description:/)).not.toBeInTheDocument();
  });

  it('ReserveSpot_routeEventId_requestsEvent', async () => {
    mockEventQuery(buildEvent());
    renderReserveSpot('event-1');

    expect(useGetData).toHaveBeenCalledWith(
      'event/event-1',
      expect.any(Function),
      expect.objectContaining({ onSuccess: expect.any(Function) })
    );

    const queryFn = vi.mocked(useGetData).mock.calls[0][1] as () => Promise<unknown>;
    await queryFn();

    expect(getEvent).toHaveBeenCalledWith({ id: 'event-1' });
  });

  it('ReserveSpot_missingEventId_requestsEventWithEmptyId', async () => {
    mockEventQuery(buildEvent());
    renderReserveSpot('');

    // NOTE: current behavior may be a bug — a missing eventId is stringified into the query key
    expect(useGetData).toHaveBeenCalledWith(
      'event/undefined',
      expect.any(Function),
      expect.objectContaining({ onSuccess: expect.any(Function) })
    );

    const queryFn = vi.mocked(useGetData).mock.calls[0][1] as () => Promise<unknown>;
    await queryFn();

    expect(getEvent).toHaveBeenCalledWith({ id: '' });
  });

  it('ReserveSpot_availableSpotsLoaded_passesSpotsToForm', () => {
    const event = buildEvent({ availableSpots: { '10:00 AM': 8 } });
    mockEventQuery(event);
    renderReserveSpot();

    expect(screen.getByTestId('make-reservation').textContent).toBe('');

    act(() => {
      querySuccess()(event);
    });

    expect(screen.getByTestId('make-reservation').textContent).toBe('10:00 AM');
  });

  it('ReserveSpot_missingAvailableSpots_passesEmptySpots', () => {
    const event = buildEvent();
    mockEventQuery(event);
    renderReserveSpot();

    act(() => {
      querySuccess()(event);
    });

    expect(screen.getByTestId('make-reservation').textContent).toBe('');
  });

  it('ReserveSpot_backToCalendar_navigatesToReservation', async () => {
    mockEventQuery(buildEvent());
    renderReserveSpot('event-1');

    await userEvent.click(
      screen.getByRole('button', { name: 'reservation:reserveSpot.backToCalendar' })
    );

    expect(screen.getByText('calendar page')).toBeInTheDocument();
  });

  it('ReserveSpot_validShopper_submitsReservationWithoutId', async () => {
    const shopper = buildShopper({
      _id: 'shopper-id',
      shopperId: 'AB12',
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@school.edu',
      grade: '5',
      school: 'Test School',
      classLoad: 4,
    });
    vi.mocked(createReservation).mockResolvedValue(undefined);
    mockEventQuery(buildEvent({ spot: 'A1' }));
    renderReserveSpot('event-1');

    await act(async () => {
      await currentForm().makeReservation(shopper, '10:00 AM (2 spots left)');
    });

    expect(createReservation).toHaveBeenCalledTimes(1);
    expect(createReservation).toHaveBeenCalledWith({
      shopperId: 'AB12',
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@school.edu',
      grade: '5',
      school: 'Test School',
      classLoad: 4,
      spotId: 'A1',
      eventId: 'event-1',
      timeSlot: '10:00 AM',
    });
  });

  it('ReserveSpot_validShopper_showsSuccessScreen', async () => {
    vi.mocked(createReservation).mockResolvedValue(undefined);
    mockEventQuery(buildEvent({ spot: 'A1' }));
    renderReserveSpot('event-1');

    let actualMessage = '';
    await act(async () => {
      actualMessage = await currentForm().makeReservation(
        buildShopper({ _id: 'shopper-id' }),
        '10:00 AM (2 spots left)'
      );
    });

    expect(actualMessage).toBe('');
    expect(screen.getByText('reservation:reserveSpot.success.title')).toBeInTheDocument();
    expect(screen.queryByTestId('make-reservation')).not.toBeInTheDocument();
  });

  it('ReserveSpot_createReservationFails_returnsApiErrorAndKeepsForm', async () => {
    vi.mocked(createReservation).mockRejectedValue({ error: 'Spot is full' });
    mockEventQuery(buildEvent({ spot: 'A1' }));
    renderReserveSpot('event-1');

    let actualMessage = '';
    await act(async () => {
      actualMessage = await currentForm().makeReservation(
        buildShopper({ shopperId: 'AB12' }),
        '10:00 AM (2 spots left)'
      );
    });

    expect(actualMessage).toBe('Spot is full');
    expect(screen.getByTestId('make-reservation')).toBeInTheDocument();
    expect(screen.queryByText('reservation:reserveSpot.success.title')).not.toBeInTheDocument();
  });

  it('ReserveSpot_missingShopper_returnsErrorWithoutCreatingReservation', async () => {
    mockEventQuery(buildEvent());
    renderReserveSpot('event-1');

    let actualMessage = '';
    await act(async () => {
      actualMessage = await currentForm().makeReservation(null, '10:00 AM');
    });

    expect(actualMessage).toBe('Error when making reservation. Please try again.');
    expect(createReservation).not.toHaveBeenCalled();
  });

  it('ReserveSpot_eventNotLoaded_submitsEmptySpotId', async () => {
    vi.mocked(createReservation).mockResolvedValue(undefined);
    mockEventQuery(undefined);
    renderReserveSpot('event-1');

    await act(async () => {
      await currentForm().makeReservation(
        buildShopper({ shopperId: 'AB12' }),
        '10:00 AM (2 spots left)'
      );
    });

    expect(createReservation).toHaveBeenCalledWith(
      expect.objectContaining({
        spotId: '',
        eventId: 'event-1',
      })
    );
  });
});
