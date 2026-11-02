import 'react-calendar/dist/Calendar.css';

import { Grid, useMediaQuery, useTheme } from '@mui/material';
import { FC } from 'react';
import { DesktopCalendar } from 'src/pages/admin/calendar/components/DesktopCalendar';
import { Event } from 'src/@types/calendar';
import { MobileCalendar } from './MobileCalendar';
import { Status } from 'src/components/RenderComponent';

interface EventCalendarProps {
  events: Event[];
  isAdmin?: boolean;
  status: Status;
}

export const EventCalendar: FC<EventCalendarProps> = (props) => {
  const { events, isAdmin = false, status } = props;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  return isMobile ? (
    <MobileCalendar events={events} isAdmin={isAdmin} status={status} />
  ) : (
    <Grid sx={{ mt: isAdmin ? 0 : 5 }}>
      <DesktopCalendar events={events} isAdmin={isAdmin} status={status} />
    </Grid>
  );
};
