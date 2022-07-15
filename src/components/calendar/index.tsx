import 'react-calendar/dist/Calendar.css';

import { useMediaQuery, useTheme } from '@mui/material';
import React, { useState } from 'react';
import Calendar from 'react-calendar';
import { DesktopCalendar } from 'src/sections/reservation/DesktopCalendar';

export const EventCalendar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const [value, onChange] = useState(new Date());

  return isMobile ? (
    <Calendar
      tileContent={({ activeStartDate, date, view }) =>
        view === 'month' && date.getDay() === 0 ? <p>It's Sunday!</p> : null
      }
      onChange={onChange}
      value={value}
    />
  ) : (
    <DesktopCalendar />
  );
};
