import { act, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { enqueueSnackbar } from 'src/test/registerMocks';
import useCountdown from './useCountdown';

function Clock({ date }: { date: Date }) {
  const { minutes, seconds } = useCountdown(date);
  return (
    <div data-testid="clock">
      {minutes}:{seconds}
    </div>
  );
}

describe('useCountdown', () => {
  beforeEach(() => {
    enqueueSnackbar.mockClear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('useCountdown_futureTime_showsRemainingMinutes', () => {
    render(<Clock date={new Date('2026-01-01T12:10:30.000Z')} />);

    expect(screen.getByTestId('clock')).toHaveTextContent('10:30');
  });

  it('useCountdown_pastTime_showsZeros', () => {
    render(<Clock date={new Date('2026-01-01T11:50:00.000Z')} />);

    expect(screen.getByTestId('clock')).toHaveTextContent('00:00');
  });

  it('useCountdown_crossesZero_notifiesCheckoutOnce', () => {
    render(<Clock date={new Date('2026-01-01T12:00:01.500Z')} />);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(enqueueSnackbar).toHaveBeenCalledTimes(1);
    expect(enqueueSnackbar).toHaveBeenCalledWith('Time to checkout! Thank you for shopping with us!', {
      variant: 'error',
      persist: true,
    });
    expect(screen.getByTestId('clock')).toHaveTextContent('00:00');
  });

  it('useCountdown_crossesFiveMinutes_notifiesOnce', () => {
    render(<Clock date={new Date('2026-01-01T12:05:02.000Z')} />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(enqueueSnackbar).toHaveBeenCalledTimes(1);
    expect(enqueueSnackbar).toHaveBeenCalledWith('Five minutes remaining to shop!', {
      variant: 'info',
      persist: true,
    });
  });

  it('useCountdown_alreadyExpired_doesNotNotify', () => {
    render(<Clock date={new Date('2026-01-01T11:50:00.000Z')} />);

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(enqueueSnackbar).not.toHaveBeenCalled();
    expect(screen.getByTestId('clock')).toHaveTextContent('00:00');
  });
});
