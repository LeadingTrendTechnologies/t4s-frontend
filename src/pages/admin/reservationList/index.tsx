import { Container } from '@mui/material';
import { useState } from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import { ReservationTable } from 'src/pages/public/reserveSpot/components/ReservationTable';
import { deleteEventReservation, getEventReservationList, getEvents } from 'src/api/events';
import { Event, EventReservation } from 'src/@types/calendar';
import { ModifyType } from 'src/@types/table';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { useSnackbar } from 'notistack';
import { Status } from 'src/components/RenderComponent';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { isConnectionError } from 'src/utils/axios';

const columns = [
  {
    name: 'ID',
    key: 'shopperId',
  },
  {
    name: 'Time Slot',
    key: 'timeSlot',
  },
  {
    name: 'First Name',
    key: 'firstName',
  },
  {
    name: 'Last Name',
    key: 'lastName',
  },
  {
    name: 'School',
    key: 'school',
  },
  {
    name: 'Email',
    key: 'email',
  },
];

const ReservationList = () => {
  const { themeStretch } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<string>('');

  const { data: events = [], isLoading: isEventsLoading } = useGetData<Event[]>(
    QueryKey.events,
    getEvents
  );
  const activeEventId =
    selectedEventId && events.some((event) => event._id === selectedEventId)
      ? selectedEventId
      : (events[0]?._id ?? '');
  const {
    data: reservations = [],
    isLoading: isReservationsLoading,
    refetch: refetchReservations,
  } = useGetData<EventReservation[]>(
    [QueryKey.reservations, activeEventId],
    () => getEventReservationList(activeEventId),
    { enabled: !!activeEventId, staleTime: Infinity }
  );

  const updateSelectedEvent = (eventId: string) => {
    setSelectedEventId(eventId);
  };

  const onModifyItem = (modifyType: ModifyType, row: EventReservation) => {
    if (modifyType === ModifyType.Delete) {
      setDeleteId(row.shopperId);
      setConfirmDelete(true);
    }
  };

  const onCanelDelete = () => {
    setDeleteId('');
    setConfirmDelete(false);
    setConfirmButtonLoading(false);
  };

  const onDelete = () => {
    setConfirmButtonLoading(true);
    deleteEventReservation(activeEventId, deleteId)
      .then(async () => {
        await refetchReservations();
        enqueueSnackbar('Delete success!');
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar('Error when trying to delete reservation. Please try again.', {
            variant: 'error',
          });
        }
      })
      .finally(() => {
        onCanelDelete();
      });
  };

  return (
    <>
      <MemoizedConfirmDialog
        title="Delete Reservation"
        subtitle="Are you sure you want to delete this reservation?"
        open={confirmDelete}
        onCancel={onCanelDelete}
        onConfirm={onDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
      />
      <Page title="Reservation: List">
        <Container maxWidth={themeStretch ? false : 'lg'}>
          <HeaderBreadcrumbs
            heading="Reservation List"
            links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Reservations' }]}
          />
          <ReservationTable
            status={
              isEventsLoading || isReservationsLoading ? Status.loading : Status.success
            }
            columns={columns}
            rows={reservations}
            isLoading={isEventsLoading}
            events={events}
            defaultOrderBy="timeSlot"
            defaultOrder="asc"
            selectedEvent={activeEventId}
            updateSelectedEvent={updateSelectedEvent}
            deleteOnly={true}
            onModify={onModifyItem}
            isEditable={true}
          />
        </Container>
      </Page>
    </>
  );
};

export default ReservationList;
