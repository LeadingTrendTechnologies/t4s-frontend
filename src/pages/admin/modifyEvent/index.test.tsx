import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { ModifyEvent } from 'src/@types/calendar';
import ThemeProvider from 'src/theme';
import 'src/test/registerMocks';
import { EventForm } from './components/EventForm';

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

const event: ModifyEvent = {
  _id: '',
  name: '',
  description: '',
  start: new Date('2026-04-15T16:00:00.000Z'),
  end: new Date('2026-04-15T18:00:00.000Z'),
  spot: '',
};

const renderNewEventForm = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ThemeProvider>
          <EventForm event={event} isNew />
        </ThemeProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('EventForm', () => {
  it('EventForm_newEvent_showsDateFields', () => {
    renderNewEventForm();

    expect(screen.getByLabelText('Event Name*')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Start Date*' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'End Date*' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Event' })).toBeInTheDocument();
  });
});
