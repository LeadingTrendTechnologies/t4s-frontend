import { format, getTime, formatDistanceToNow } from 'date-fns';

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

export function fTimestamp(date: Date | string | number) {
  return getTime(new Date(date));
}

export function fDateTimeSuffix(date: Date | string | number) {
  return format(new Date(date), 'dd/MM/yyyy hh:mm p');
}

export function fToNow(date: Date | string | number) {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
  });
}

export const formatTime = (date: Date | string) =>
  new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
