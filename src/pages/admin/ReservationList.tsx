import { Container } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import { ReservationTable } from 'src/pages/public/reserveSpot/components/ReservationTable';
import { Reservation } from 'src/@types/reservation';
import { getEvents } from 'src/api/calendar';
import { deleteReservation, getReservations } from 'src/api/reservation';
import { Event } from 'src/@types/calendar';
import { ModifyType, Row } from 'src/@types/table';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { socket } from 'src/socket';
import socketIO from 'src/models/socketIO';
import { useSnackbar } from 'notistack';
import { Status } from '../../components/RenderComponent';

const columns = [
  {
    name: 'ID',
    key: 'userId',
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

  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<string>('');

  const onReservationChange = (operationType: string, document: any) => {
    if (document) {
      switch (operationType) {
        case socketIO.reservation.create:
          setReservations((totalItems) => {
            const reservationList = [...totalItems];
            reservationList.push(document);
            return reservationList;
          });
          break;

        case socketIO.reservation.delete:
          setReservations((totalItems) => {
            const reservationList = [...totalItems];

            const index = reservationList.findIndex((item) => item._id === document._id);
            reservationList.splice(index, 1);
            return reservationList;
          });
          break;

        case socketIO.reservation.update:
          setReservations((totalItems) => {
            const reservationList = [...totalItems];

            const index = reservationList.findIndex((item) => item._id === document._id);
            reservationList[index] = document;
            return reservationList;
          });
          break;
        default:
          break;
      }
    }
  };

  useEffect(() => {
    // eslint-disable-next-line
    let mounted = true;
    getEvents().then((res) => {
      setEvents(res);
      if (res && res.length > 0) {
        setSelectedEvent(res[0]._id);
      } else {
        setIsLoading(false);
      }
    });

    socket.on('reservationUpdate', (data) => {
      onReservationChange(data.operationType, data.document);
    });

    return () => {
      // eslint-disable-next-line
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      setIsLoading(true);
      getReservations(selectedEvent).then((res) => {
        if (res) {
          setReservations(res);
          setIsLoading(false);
        }
      });
    }
  }, [selectedEvent]);

  const updateSelectedEvent = useCallback((eventId: string) => {
    setSelectedEvent(() => eventId);
  }, []);

  const onModifyItem = (modifyType: ModifyType, row: Row) => {
    if (modifyType === ModifyType.Delete) {
      setDeleteId(row._id);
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
    deleteReservation(deleteId)
      .then(() => {
        enqueueSnackbar('Delete success!');
      })
      .catch(() => {
        enqueueSnackbar('Error when trying to delete reservation. Please try again.', {
          variant: 'error',
        });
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
            status={Status.success}
            columns={columns}
            rows={reservations}
            isLoading={isLoading}
            events={events}
            selectedEvent={selectedEvent}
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
