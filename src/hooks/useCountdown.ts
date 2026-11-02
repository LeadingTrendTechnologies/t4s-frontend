import { useSnackbar } from 'notistack';
import { useEffect, useRef, useState } from 'react';

// ----------------------------------------------------------------------

const FIVE_MINUTES_MS = 5 * 60 * 1000;

export const CHECKOUT_TIME_MESSAGE = 'Time to checkout! Thank you for shopping with us!';

const ZERO_COUNTDOWN = {
  days: '00',
  hours: '00',
  minutes: '00',
  seconds: '00',
};

const pad = (value: number) => String(value).padStart(2, '0');

const formatRemaining = (distance: number) => {
  const totalSeconds = Math.floor(distance / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
};

export default function useCountdown(date: Date) {
  const targetTime = date.getTime();
  const [countdown, setCountdown] = useState(() => {
    const distance = targetTime - Date.now();
    return distance > 0 ? formatRemaining(distance) : ZERO_COUNTDOWN;
  });

  const { enqueueSnackbar } = useSnackbar();
  const enqueueSnackbarRef = useRef(enqueueSnackbar);
  enqueueSnackbarRef.current = enqueueSnackbar;

  useEffect(() => {
    let previousDistance: number | null = null;
    let warnedAtFiveMinutes = false;
    let warnedAtExpiry = false;

    const setNewTime = () => {
      const distance = targetTime - Date.now();

      if (distance <= 0) {
        setCountdown(ZERO_COUNTDOWN);
        if (previousDistance !== null && previousDistance > 0 && !warnedAtExpiry) {
          warnedAtExpiry = true;
          enqueueSnackbarRef.current(CHECKOUT_TIME_MESSAGE, {
            variant: 'error',
            persist: true,
          });
        }
        previousDistance = distance;
        return;
      }

      if (
        !warnedAtFiveMinutes &&
        previousDistance !== null &&
        previousDistance > FIVE_MINUTES_MS &&
        distance <= FIVE_MINUTES_MS
      ) {
        warnedAtFiveMinutes = true;
        enqueueSnackbarRef.current('Five minutes remaining to shop!', {
          variant: 'info',
          persist: true,
        });
      }

      previousDistance = distance;
      setCountdown(formatRemaining(distance));
    };

    setNewTime();
    const interval = setInterval(setNewTime, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  return countdown;
}

// Usage
// const countdown = useCountdown(new Date('07/07/2022 21:30'));
