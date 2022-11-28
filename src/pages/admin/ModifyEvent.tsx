import { Button, Container } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Event, ModifyEvent as ModifyEventInterface } from 'src/@types/calendar';
import { deleteEvent, getEvent } from 'src/api/calendar';
import appIcons from 'src/appIcons';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { EventForm } from 'src/sections/calendar/EventForm';

const ModifyEvent = () => {
  const { themeStretch } = useSettings();
  const { pathname } = useLocation();
  const { id = '' } = useParams();

  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const isNew = pathname.includes('new');

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [event, setEvent] = useState<ModifyEventInterface>({
    _id: '',
    description: '',
    name: '',
    start: new Date(),
    end: new Date(),
    spotId: '',
  });

  const requestComplete = (message: string) => {
    enqueueSnackbar(message);
    navigate(PATH_DASHBOARD.calendar.root);
  };

  const requestFailed = (message: string) => {
    enqueueSnackbar(message, { variant: 'error' });
  };

  useEffect(() => {
    if (!isNew) {
      getEvent(id).then((response: Event) => {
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
      .catch(() => {
        requestFailed('Error when deleting event, please try again.');
      });
  };

  const toggleConfirmDialog = () => {
    setConfirmDelete((oldState) => !oldState);
  };

  const onCancel = () => {
    toggleConfirmDialog();
  };

  return (
    <>
      <MemoizedConfirmDialog
        open={confirmDelete}
        title="Delete Item"
        subtitle="Are you sure you want to delete this event?"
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
              { name: 'Calendar', href: PATH_DASHBOARD.calendar.root },
              { name: isNew ? 'New item' : 'Edit Item' },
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
          <EventForm event={event} isNew={isNew} />
        </Container>
      </Page>
    </>
  );
};

export default ModifyEvent;
