import { Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';

interface TimerProps {
  initialMinute: number;
  initialSeconds?: number;
  styles?: string;
  classes?: {
    container?: string;
    timer?: string;
  };
  className?: string;
}

const Timer = (props: TimerProps) => {
  const { initialMinute = 0, initialSeconds = 0, classes, className } = props;
  const [minutes, setMinutes] = useState(initialMinute);
  const [seconds, setSeconds] = useState(initialSeconds);

  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    let myInterval = setInterval(() => {
      if (seconds > 0) {
        setSeconds(seconds - 1);
      }
      if (seconds === 0) {
        if (minutes === 0) {
          clearInterval(myInterval);
        } else {
          setMinutes(minutes - 1);
          setSeconds(59);
        }
      }
    }, 1000);
    return () => {
      clearInterval(myInterval);
    };
  });

  useEffect(() => {
    if (minutes === 5 && seconds === 0) {
      enqueueSnackbar('Five minutes remaining to shop!', { variant: 'info' });
    }
  }, [minutes]);

  return (
    <div className={classes?.container}>
      {minutes === 0 && seconds === 0 ? null : (
        <Typography className={className}>
          {' '}
          {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
        </Typography>
      )}
    </div>
  );
};

export default Timer;
