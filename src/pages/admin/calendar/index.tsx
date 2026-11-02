import { Button, Container } from '@mui/material';
import { Event } from 'src/@types/calendar';
import { getEvents } from 'src/api/events';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import { Status } from 'src/components/RenderComponent';
import useSettings from 'src/hooks/useSettings';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { EventCardList } from 'src/pages/public/reservation/components/EventCardList';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';
import appIcons from 'src/appIcons';

export default function Calendar() {
  const { themeStretch } = useSettings();

  const { data: events = [], status } = useGetData(QueryKey.adminEvents, () => getEvents({}));

  return (
    <Page title="Events">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Events"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Events' }]}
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
        <EventCardList
          events={(events as Event[]) || []}
          status={status as Status}
          emptyMessage="No events created"
          to={(event) => `${PATH_DASHBOARD.calendar.event}/${event._id}`}
        />
      </Container>
    </Page>
  );
}
