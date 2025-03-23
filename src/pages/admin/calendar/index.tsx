// @mui
import 'react-calendar/dist/Calendar.css';
// sections
import { Button, Container } from '@mui/material';
import { EventCalendar } from 'src/pages/admin/calendar/components';
import { getEvents } from 'src/api/calendar';
import { Event } from 'src/@types/calendar';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';
import { useState, useEffect } from 'react';
import appIcons from 'src/appIcons';

// ----------------------------------------------------------------------

export default function Calendar() {
  const [events, setEvents] = useState<Event[]>([]);

  const { themeStretch } = useSettings();

  useEffect(() => {
    getEvents().then((response: Event[]) => {
      setEvents(response);
    });
  }, []);

  return (
    <Page title="Calendar">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Calendar"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Calendar' }]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.calendar.new}
              startIcon={<Iconify icon={appIcons.plus} />}
            >
              New Event
            </Button>
          }
        />
        <EventCalendar events={events} isAdmin />
      </Container>
    </Page>
  );
}
