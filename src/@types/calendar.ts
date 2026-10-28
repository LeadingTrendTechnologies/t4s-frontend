import { EventInput } from '@fullcalendar/common';

export type CalendarView = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'listWeek';

export type CalendarState = {
  isLoading: boolean;
  error: Error | string | null;
  events: EventInput[];
  isOpenModal: boolean;
  selectedEventId: null | string;
  selectedRange: null | { start: Date; end: Date };
};

export interface AvailableSpots {
  [key: string]: number;
}


export interface Event {
  _id: string;
  name: string;
  description: string;
  start: string;
  end: string;
  spot: string;
  availableSpots?: AvailableSpots;
  reservationCount?: number;
}

export interface EventReservation {
  createdAt: string;
  shopperId: string;
  firstName: string;
  lastName: string;
  school: string;
  email: string;
}

export interface ModifyEvent extends Omit<Event, 'start' | 'end'> {
  start: Date | null;
  end: Date | null;
}

export interface PastEvent {
  date: string;
  id: string;
}
