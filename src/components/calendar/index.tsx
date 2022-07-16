import 'react-calendar/dist/Calendar.css';

import { useMediaQuery, useTheme } from '@mui/material';
import React, { FC } from 'react';
import { DesktopCalendar } from 'src/components/calendar/DesktopCalendar';
import { Event } from 'src/@types/calendar';
import { MobileCalendar } from './MobileCalendar';

interface EventCalendar {
  events: Event[];
}

export const EventCalendar: FC<EventCalendar> = (props) => {
  const { events } = props;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  return isMobile ? <MobileCalendar events={events} /> : <DesktopCalendar events={events} />;
};
