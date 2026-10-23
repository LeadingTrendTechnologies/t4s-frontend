import 'react-calendar/dist/Calendar.css';
import { Button, Container } from '@mui/material';
import { EventCalendar } from 'src/pages/admin/calendar/components';
import { getEvents } from 'src/api/calendar';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';
import appIcons from 'src/appIcons';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { Status } from 'src/components/RenderComponent';

export default function Calendar() {
  const { themeStretch } = useSettings();

  const { data: events = [], status } = useGetData(QueryKey.adminEvents, () => getEvents({}));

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
        <EventCalendar events={events} isAdmin status={status as Status} />
      </Container>
    </Page>
  );
}
