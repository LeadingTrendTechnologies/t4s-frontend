import { EventInput } from '@fullcalendar/common';

// ----------------------------------------------------------------------

export type CalendarView = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'listWeek';

export type CalendarState = {
  isLoading: boolean;
  error: Error | string | null;
  events: EventInput[];
  isOpenModal: boolean;
  selectedEventId: null | string;
  selectedRange: null | { start: Date; end: Date };
};

export interface Event {
  _id: string;
  description: string;
  end: string;
  name: string;
  spotId: string;
  start: string;
}

export interface ModifyEvent extends Omit<Event, 'start' | 'end'> {
  start: Date | null;
  end: Date | null;
}

export interface PastEvent {
  date: string;
  id: string;
}
