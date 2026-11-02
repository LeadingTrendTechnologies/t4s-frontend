import { format } from 'date-fns';

// ----------------------------------------------------------------------

export function fDate(date: Date | string | number) {
  return format(new Date(date), 'MMMM yyyy');
}

export function fDateTime(date: Date | string | number) {
  return format(new Date(date), 'MMM dd yyyy p');
}

export function fDateTimeWithoutTime(date: Date | string | number) {
  return format(new Date(date), 'PPPP');
}

export const formatTime = (date: Date | string) =>
  new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
