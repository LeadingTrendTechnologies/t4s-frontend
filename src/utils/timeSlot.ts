const CLOCK_TIME = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?$/i;

export const clockTimeToSeconds = (value: unknown): number | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const match = value.trim().match(CLOCK_TIME);
  if (!match) {
    return null;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] ? Number(match[3]) : 0;
  const meridiem = match[4]?.replace(/\./g, '').toLowerCase();

  if (minutes > 59 || seconds > 59) {
    return null;
  }

  if (meridiem === 'am' || meridiem === 'pm') {
    if (hours < 1 || hours > 12) {
      return null;
    }
    hours = meridiem === 'am' ? (hours === 12 ? 0 : hours) : hours === 12 ? 12 : hours + 12;
  } else if (hours > 23) {
    return null;
  }

  return hours * 3600 + minutes * 60 + seconds;
};

export const compareTimeSlots = (left: unknown, right: unknown) => {
  const leftSeconds = clockTimeToSeconds(left);
  const rightSeconds = clockTimeToSeconds(right);

  if (leftSeconds !== null && rightSeconds !== null) {
    return leftSeconds - rightSeconds;
  }
  if (leftSeconds !== null) {
    return -1;
  }
  if (rightSeconds !== null) {
    return 1;
  }

  return String(left ?? '').localeCompare(String(right ?? ''), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};
