import { Button, Container, Grid } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Event, ModifyEvent as ModifyEventInterface } from 'src/@types/calendar';
import { deleteEvent, getEvent } from 'src/api/events';
import appIcons from 'src/appIcons';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { QueryKey, useInvalidateQueries } from 'src/hooks/useQueryHook';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { isConnectionError } from 'src/utils/axios';
import { EventForm } from './components/EventForm';

const ModifyEvent = () => {
  const { themeStretch } = useSettings();
  const { pathname } = useLocation();
  const { id = '' } = useParams();

  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const invalidateQueries = useInvalidateQueries([
    QueryKey.adminEvents,
    QueryKey.events,
    QueryKey.pastEvents,
  ]);

  const isNew = pathname.includes('new');

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [event, setEvent] = useState<ModifyEventInterface>({
    _id: '',
    description: '',
    name: '',
    start: new Date(),
    end: new Date(),
    spot: '',
  });

  const requestComplete = async (message: string) => {
    await invalidateQueries();
    enqueueSnackbar(message);
    navigate(PATH_DASHBOARD.calendar.root);
  };

  const requestFailed = (message: string) => {
    enqueueSnackbar(message, { variant: 'error' });
  };

  useEffect(() => {
    if (!isNew) {
      getEvent({ id, showAdminFields: true }).then((response: Event) => {
        // eslint-disable-next-line
        const { start, end, ...restEvent } = response;
        setEvent({
          ...restEvent,
          start: new Date(response.start),
          end: new Date(response.end),
        });
      });
    }
  }, [isNew, id]);

  const onDelete = () => {
    deleteEvent(event._id)
      .then(() => {
        requestComplete('Event successfully deleted!');
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          requestFailed('Error when deleting event, please try again.');
        }
      });
  };

  const toggleConfirmDialog = () => {
    setConfirmDelete((oldState) => !oldState);
  };

  const onCancel = () => {
    toggleConfirmDialog();
  };

  const reservationCount = event.reservationCount ?? 0;
  const deleteSubtitle =
    reservationCount > 0
      ? `This event has ${reservationCount} reservation${
          reservationCount === 1 ? '' : 's'
        }. Deleting it will cancel ${
          reservationCount === 1 ? 'it' : 'them'
        } and an email will be sent to these teachers letting them know the event was deleted. Are you sure you want to delete this event?`
      : 'Are you sure you want to delete this event?';

  return (
    <>
      <MemoizedConfirmDialog
        open={confirmDelete}
        title="Delete Item"
        subtitle={deleteSubtitle}
        onConfirm={onDelete}
        onCancel={onCancel}
        confirmButtonText="Delete"
      />
      <Page title={`Event: ${isNew ? 'Create a new event' : 'Edit event'}`}>
        <Container maxWidth={themeStretch ? false : 'lg'}>
          <HeaderBreadcrumbs
            heading={`${isNew ? 'Create a new event' : 'Edit event'}`}
            links={[
              { name: 'Dashboard', href: PATH_DASHBOARD.root },
              { name: 'Events', href: PATH_DASHBOARD.calendar.root },
              { name: isNew ? 'Create Event' : 'Edit Item' },
            ]}
            action={
              !isNew && (
                <Button
                  onClick={toggleConfirmDialog}
                  variant="contained"
                  startIcon={<Iconify icon={appIcons.trash} />}
                >
                  Delete Item
                </Button>
              )
            }
          />
          <Grid
            sx={{
              pb: 3,
            }}
          >
            <Button variant="contained" onClick={() => navigate(PATH_DASHBOARD.calendar.root)}>
              <Iconify icon={appIcons.arrow.filled.left} width={20} height={20} />
              Back
            </Button>
          </Grid>
          <EventForm event={event} isNew={isNew} />
        </Container>
      </Page>
    </>
  );
};

export default ModifyEvent;
