import { LoadingButton } from '@mui/lab';
import {
  Accordion,
  AccordionSummary,
  Typography,
  AccordionDetails,
  Grid,
  Tooltip,
  IconButton,
  Button,
  CircularProgress,
  styled,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useState } from 'react';
import Iconify from 'src/components/Iconify';
import { fDateTimeWithoutTime } from 'src/utils/formatTime';
import { SelectTime } from '../../reserveSpot/components/SelectTime';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import appIcons from 'src/appIcons';
import { AvailableSpots } from 'src/@types/calendar';
import { ShopperReservation } from 'src/@types/shopper';
import { deleteEventReservation, getEventAvailableSpots, updateEventReservation } from 'src/api/events';
import { QueryKey, useGetData, useInvalidateQueries, useMutateData } from 'src/hooks/useQueryHook';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';

const ResponsiveGrid = styled(Grid)(({ theme }) => ({
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column',
  },
}));

interface ReservationInfoProps {
  reservation: ShopperReservation;
  shopperId: string;
}

export const ReservationInfo: React.FC<ReservationInfoProps> = ({
  reservation,
  shopperId,
}) => {
  const [open, setOpen] = useState<boolean>(false);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);

  const { data, isLoading: isLoadingAvailableSpots } = useGetData<{ availableSpots: AvailableSpots }>([QueryKey.eventAvailableSpots, reservation.eventId], () => getEventAvailableSpots(reservation.eventId), {
    enabled: !!reservation.eventId,
  });

  const { enqueueSnackbar } = useSnackbar();
  const reservationQueryKeys = [QueryKey.shopperReservations, QueryKey.eventAvailableSpots];
  const invalidateReservationQueries = useInvalidateQueries(reservationQueryKeys);

  const { mutate: updateEventReservationApi, isLoading: isUpdatingEventReservation } = useMutateData<{eventId: string, shopperId: string, timeSlot: string}>(updateEventReservation, reservationQueryKeys, {
    onSuccess: () => {
      enqueueSnackbar('Reservation successfully updated!');
      setOpen(false);
      setSelectedTime('');
    },
    onError: (error: unknown) => {
      if (isConnectionError(error)) return;
      enqueueSnackbar(getApiErrorMessage(error, 'Error when updating reservation. Please try again.'), {
        variant: 'error',
      });
    },
  });

  const onEdit = () => {
    setOpen(true);

  };

  const onSave = async () => {
    await updateEventReservationApi({ data: { eventId: reservation.eventId, shopperId, timeSlot: selectedTime } });
  };

  const onCancel = () => {
    setOpen(false);
    setSelectedTime('');
  };

  const onDelete = () => {
    setConfirmButtonLoading(true);
    deleteEventReservation(reservation.eventId, shopperId)
      .then(async () => {
        await invalidateReservationQueries();
        enqueueSnackbar('Reservation successfully deleted!');
      })
      .catch((err) => {
        if (isConnectionError(err)) return;
        enqueueSnackbar(getApiErrorMessage(err, 'Error when deleting reservation. Please try again.'), {
          variant: 'error',
        });
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  const onCancelDelete = () => {
    setConfirmDelete(false);
    setConfirmButtonLoading(false);
  };

  return (
    <>
      <MemoizedConfirmDialog
        title="Delete Reservation"
        subtitle="Are you sure you want to delete this reservation?"
        open={confirmDelete}
        onCancel={onCancelDelete}
        onConfirm={onDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
      />
      <Accordion
        key={reservation.eventId}
        style={{ border: '1px solid rgba(145, 158, 171, 0.24)' }}
        expanded={open}
      >
        <AccordionSummary>
          <ResponsiveGrid
            container
            sx={{ justifyContent: 'space-between', alignItems: 'center', textAlign: 'center' }}
          >
            <Typography>
              {fDateTimeWithoutTime(reservation.start)} at {reservation.timeSlot}
            </Typography>
            <Grid>
              {!open && (
                <Tooltip title="Edit" placement="top">
                  <IconButton color="inherit" onClick={onEdit}>
                    <Iconify icon={appIcons.editPencil} />
                  </IconButton>
                </Tooltip>
              )}

              <Tooltip title="Delete" placement="top">
                <IconButton onClick={() => setConfirmDelete(true)} color="error">
                  <Iconify icon={appIcons.trash} />
                </IconButton>
              </Tooltip>
            </Grid>
          </ResponsiveGrid>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container sx={{
            justifyContent: "center"
          }}>
            {isLoadingAvailableSpots ? (
              <Grid sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <CircularProgress color="primary" sx={{ mb: 2 }} />
                <Typography>Getting Available times...</Typography>
              </Grid>
            ) : (
              <Grid sx={{ width: '100%' }}>
                <Typography>Select a new time</Typography>
                <SelectTime
                  spots={data?.availableSpots ?? {}}
                  setSelectedTime={setSelectedTime}
                  selectedTime={selectedTime}
                />
                <Grid
                  container
                  sx={{
                    justifyContent: "center",
                    mt: 3
                  }}>
                  <Button sx={{ mr: 4 }} variant="contained" onClick={onCancel}>
                    Cancel
                  </Button>
                  <LoadingButton
                    loading={isUpdatingEventReservation}
                    disabled={!selectedTime}
                    variant="contained"
                    onClick={onSave}
                  >
                    Save
                  </LoadingButton>
                </Grid>
              </Grid>
            )}
          </Grid>
        </AccordionDetails>
      </Accordion>
    </>
  );
};
