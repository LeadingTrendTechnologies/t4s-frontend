import 'react-calendar/dist/Calendar.css';

import { Grid, useMediaQuery, useTheme } from '@mui/material';
import React, { FC } from 'react';
import { DesktopCalendar } from 'src/components/calendar/DesktopCalendar';
import { Event } from 'src/@types/calendar';
import { MobileCalendar } from './MobileCalendar';

interface EventCalendar {
  events: Event[];
  isAdmin?: boolean;
}

export const EventCalendar: FC<EventCalendar> = (props) => {
  const { events, isAdmin = false } = props;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  return isMobile ? (
    <MobileCalendar events={events} isAdmin={isAdmin} />
  ) : (
    <Grid sx={{ mt: isAdmin ? 0 : 5 }}>
      <DesktopCalendar events={events} isAdmin={isAdmin} />
    </Grid>
  );
};
